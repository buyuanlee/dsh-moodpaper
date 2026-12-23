import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { apply, createHost } from '../src/host.js'
import { ACCESS_KEY, PROFILE_KEY } from '../src/store.js'
import { CURATED, dateKey, dailyEntry, nextDaily, presentPhoto, validSavedPhoto } from '../src/catalog.js'
import { fallbackPalette } from '../src/theme.js'

// The fake implements DSH's serialized modifyRecord contract, never the user's store.
function fixture(t, reply = () => { throw new Error('unexpected network call') }) {
  const records = new Map(), calls = []
  let queue = Promise.resolve(), route
  const credentials = {
    async readRecord(key) { return structuredClone(records.get(key)) },
    async describeRecord(key) { return { configured: records.has(key), kind: records.get(key)?.kind, writable: true } },
    modifyRecord(key, change) {
      const task = queue.then(async () => {
        const next = await change(await this.readRecord(key))
        if (next !== undefined) records.set(key, structuredClone(next))
        return this.readRecord(key)
      })
      queue = task.catch(() => {})
      return task
    },
    async deleteRecord(key) { records.delete(key) },
  }
  const ctx = {
    get: key => key === 'credentials' ? credentials : undefined,
    effect: fn => fn(), webServer: { register(r) { route = r; return () => {} } },
  }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url: String(url), options })
    return reply(String(url), options)
  })
  apply(ctx)
  const request = async (path, body, headers = {}, encrypted = false, peer = undefined) => {
    const req = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))])
    req.url = `${route.path}/api/${path}`
    req.method = body === undefined ? 'GET' : 'POST'
    req.socket = { encrypted }
    req.headers = { host: 'localhost:8080', origin: 'http://localhost:8080', 'content-type': 'application/json', ...headers }
    if (headers.origin === undefined && Object.hasOwn(headers, 'origin')) delete req.headers.origin
    const res = { writeHead(status, fields) { this.status = status; this.fields = fields }, end(text) { this.body = JSON.parse(text) } }
    await route.handler(req, res, peer)
    assert.equal(res.fields['cache-control'], 'no-store')
    return { status: res.status, ...res.body }
  }
  return { request, calls, records, ctx }
}
const pin = photo => ({ photo, palette: fallbackPalette(photo.tone) })
const choose = photo => ({ patch: { enabled: true, source: 'pin' }, pin: pin(photo) })
const key = 'fixture-only-access-key'
const id = 'Abc_1234-xY'
const location = `https://api.unsplash.com/photos/${id}/download?ixid=keep%3D`
const photo = {
  id, width: 3200, height: 2400, color: '#123456', alt_description: 'A lake',
  urls: { raw: 'https://images.unsplash.com/photo-1234567890123-abc123?ixid=keep%3D&ixlib=rb-4.1.0&w=9000' },
  user: { name: 'A Name', username: 'artist', links: { html: 'https://unsplash.com/@artist' } },
  links: { html: `https://unsplash.com/photos/a-lake-${id}`, download_location: location },
}
const results = p => Response.json({ results: [p], total: 25, total_pages: 2 })

test('daily, next and gallery rotate through all curated entries on local dates', async t => {
  const { ctx, calls } = fixture(t)
  const date = new Date(2026, 11, 31, 23, 59)
  const state = await createHost(ctx, { clock: () => date }).describe()
  assert.equal(state.date, dateKey(date))
  assert.equal(state.today.id, dailyEntry(date).id)
  assert.equal(state.next.id, dailyEntry(new Date(2027, 0, 1)).id)
  assert.ok(CURATED.length >= 24)
  assert.equal(new Set(CURATED.map((_, i) => nextDaily(date, i).id)).size, CURATED.length)
  assert.equal(state.curated.length, CURATED.length)
  assert.ok([state.today, state.next, ...state.curated].every(validSavedPhoto))
  assert.equal(calls.length, 0)
})

test('pin only photo and palette, read back, reject invalid changes and clear explicitly', async t => {
  const { request, records, calls } = fixture(t)
  const p = presentPhoto(CURATED[0])
  const saved = await request('prefs', choose(p))
  assert.equal(saved.preferences.source, 'pin')
  assert.deepEqual(saved.preferences.pin, pin(p))
  assert.deepEqual((await request('state')).preferences, saved.preferences)
  assert.equal(records.get(PROFILE_KEY).kind, 'grant')
  for (const bad of [
    { ...choose(p), pin: {} }, choose({ ...p, url: 'https://example.org/image' }),
    { ...choose(p), pin: { photo: p, palette: { ...pin(p).palette, mean: [-1, 1, 1] } } },
    { patch: { pin: pin(p) } }, { patch: { revision: 8 } }, { patch: { veil: 90 } }, { patch: { enabled: 'yes' } },
  ]) assert.equal((await request('prefs', bad)).status, 400)
  assert.deepEqual((await request('state')).preferences, saved.preferences)
  const cleared = await request('prefs', { patch: {}, pin: null })
  assert.equal(cleared.preferences.pin, null)
  assert.equal(cleared.preferences.source, 'daily')
  assert.equal((await request('prefs', { patch: { source: 'pin' } })).status, 400)
  assert.equal(calls.length, 0)
})

test('patches merge and increment revision inside the credential lock', async t => {
  const { request } = fixture(t)
  await Promise.all([{ enabled: true }, { blur: 12 }, { veil: 65 }].map(patch => request('prefs', { patch })))
  const { preferences: p } = await request('state')
  assert.deepEqual([p.enabled, p.blur, p.veil, p.revision], [true, 12, 65, 3])
})

test('stored metadata is normalized on read, including old style fields and invalid URLs', async t => {
  const { request, records } = fixture(t)
  const item = pin(presentPhoto(CURATED[0]))
  const payload = { source: 'pin', pin: { ...item, style: 'discard' }, revision: -3, extra: 'discard' }
  records.set(PROFILE_KEY, { kind: 'grant', payload })
  assert.deepEqual((await request('state')).preferences.pin, item)
  item.photo.thumb = 'https://images.unsplash.com.example.org/photo-1234567890123'
  assert.equal((await request('state')).preferences.pin, null)
})

test('BYOK stays isolated; preserve API tracking, attribution and register once after pin only', async t => {
  const { request, records, calls } = fixture(t, url => url === location ? Response.json({}) : results(photo))
  assert.equal((await request('search', { query: 'lake' })).code, 'NO_KEY')
  const saved = await request('key', { key })
  assert.equal(saved.key.configured, true)
  assert.deepEqual(records.get(ACCESS_KEY), { kind: 'api-key', key })
  const data = await request('search', { query: 'lake', page: 1, sort: 'relevant' })
  assert.equal(data.hasMore, true)
  const p = data.results[0]
  assert.equal(p.source, 'search')
  assert.equal(p.credit.name, 'A Name')
  assert.equal(new URL(p.credit.url).pathname, '/@artist')
  assert.equal(new URL(p.pageUrl).pathname, `/photos/a-lake-${id}`)
  for (const link of [p.pageUrl, p.credit.url]) assert.equal(new URL(link).searchParams.get('utm_medium'), 'referral')
  for (const [link, width] of [[p.url, '2560'], [p.thumb, '640']]) {
    const u = new URL(link)
    assert.equal(u.searchParams.get('ixid'), 'keep=')
    assert.equal(u.searchParams.get('w'), width)
  }
  assert.equal((await request('download', { id })).ok, false)
  assert.equal((await request('prefs', choose(p))).preferences.source, 'pin')
  const state = await request('state')
  assert.deepEqual(state.preferences.pin.photo, p)
  assert.equal(calls.length, 1)
  assert.equal((await request('download', { id })).ok, true)
  assert.equal((await request('download', { id })).ok, false)
  assert.equal(calls.length, 2)
  assert.equal(calls[1].url, location)
  assert.equal(new URL(calls[0].url).searchParams.get('order_by'), 'relevant')
  for (const call of calls) {
    assert.equal(call.options.headers.Authorization, `Client-ID ${key}`)
    assert.equal(call.options.redirect, call.url === location ? 'manual' : 'error')
    assert.ok(!call.url.includes(key))
  }
  const output = JSON.stringify([saved, data, state, records.get(PROFILE_KEY)])
  assert.ok(!output.includes(key) && !output.includes('download?'))
  assert.equal((await request('key', { remove: true })).key.configured, false)
  assert.ok(!records.has(ACCESS_KEY))
})

test('only exact API-issued download locations matching a returned photo are accepted', async t => {
  let download_location
  const { request, calls } = fixture(t, () => results({ ...photo, links: { ...photo.links, download_location } }))
  await request('key', { key })
  for (download_location of [location.replace(id, 'wrong-id'), location.replace('api.', ''), location.replace('api.', 'user@api.'), location.replace('https:', 'http:')]) {
    const result = await request('search', { query: 'lake' })
    if (result.results.length) await request('prefs', choose(result.results[0]))
    assert.equal((await request('download', { id })).ok, false)
  }
  assert.equal(calls.length, 4)
})

test('reject cross-origin and malformed requests, allow matching HTTPS, mask upstream errors', async t => {
  const { request, calls } = fixture(t, () => { throw new Error(key) })
  assert.equal((await request('state', undefined, { origin: 'https://other.example' })).status, 403)
  assert.equal((await request('key', { key }, { origin: 'null' })).status, 403)
  assert.equal((await request('key', { key }, { origin: 'https://localhost:8080' }, true)).status, 200)
  assert.equal((await request('prefs', null)).status, 400)
  assert.equal((await request('search', { query: 'lake', page: 0 })).code, 'BAD_PAGE')
  const error = await request('search', { query: 'lake' })
  assert.equal(error.status, 502)
  assert.ok(!JSON.stringify(error).includes(key))
  assert.equal(calls.length, 1)
})

test('rejected keys, rate limits and invalid responses never expose upstream details', async t => {
  let response
  const { request } = fixture(t, () => response)
  await request('key', { key })
  for (const [status, code] of [[401, 'KEY_REJECTED'], [429, 'RATE_LIMIT'], [503, 'UPSTREAM'], [200, 'UPSTREAM']]) {
    response = new Response(key, { status })
    const data = await request('search', { query: 'sky' })
    assert.equal(data.code, code)
    assert.ok(!JSON.stringify(data).includes(key))
  }
})

test('changing the key invalidates earlier download locations without removing the wallpaper', async t => {
  const { request, calls } = fixture(t, () => results(photo))
  await request('key', { key })
  const data = await request('search', { query: 'lake' })
  await request('prefs', choose(data.results[0]))
  await request('key', { key: 'another-fixture-only-key' })
  assert.equal((await request('download', { id })).code, 'BAD_ID')
  assert.equal((await request('state')).preferences.pin.photo.id, id)
  assert.equal(calls.length, 1)
})

test('desktop forwarded POST with authenticated peer succeeds while unauthenticated or cross-site fails', async t => {
  const { request, records } = fixture(t)
  const p = presentPhoto(CURATED[1])
  const peer = { principal: { kind: 'owner' } }
  const ok = await request('prefs', choose(p), { origin: undefined }, false, peer)
  assert.equal(ok.status, 200)
  assert.equal(ok.preferences.pin.photo.id, p.id)
  assert.equal((await request('prefs', choose(p), { origin: undefined }, false, undefined)).status, 403)
  assert.equal((await request('prefs', choose(p), { origin: 'https://other.example' }, false, peer)).status, 403)
  assert.equal((await request('prefs', choose(p), { origin: undefined, 'sec-fetch-site': 'cross-site' }, false, peer)).status, 403)
  const updated = await request('prefs', { patch: { sidebarOpacity: 40, chatOpacity: 88 } }, { origin: undefined }, false, peer)
  assert.equal(updated.preferences.sidebarOpacity, 40)
  assert.equal(updated.preferences.chatOpacity, 88)
  assert.equal((await request('prefs', { patch: { sidebarOpacity: 10 } })).status, 400)
  assert.equal((await request('prefs', { patch: { chatOpacity: 110 } })).status, 400)
  records.set(PROFILE_KEY, { kind: 'grant', payload: { enabled: true, source: 'daily', veil: 30, blur: 0, revision: 1 } })
  const migrated = await request('state')
  assert.equal(migrated.preferences.sidebarOpacity, 72)
  assert.equal(migrated.preferences.chatOpacity, 72)
})
