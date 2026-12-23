// Only the Host sends an Access Key to the official Unsplash API.
import { createStore, cleanPin } from './store.js'
import { CURATED, dateKey, dailyEntry, nextDaily, presentPhoto, normalizeSearchPhoto } from './catalog.js'

const BASE = '/moodpaper'
const API = 'https://api.unsplash.com'
const PAGE_SIZE = 18
const HOUR = 3600000
const LIMIT = 32768
const errors = {
  METHOD: [405, '请求方法不受支持'], ORIGIN: [403, '仅接受来自 DSH 的同源请求'],
  NOT_FOUND: [404, '未找到请求的接口'], TYPE: [415, '仅接受 JSON 请求'],
  BAD_JSON: [400, '请求格式有误'], LARGE: [413, '数据超出大小限制'], BAD_INPUT: [400, '无效的偏好或图片数据'],
  BAD_ID: [400, '未找到本次选择的搜索结果'], BAD_SORT: [400, '无效的排序方式'],
  BAD_PAGE: [400, '页码超出范围'], BAD_QUERY: [400, '请输入 1–120 个字符的关键词'],
  NO_STORE: [503, 'DSH 凭据库尚未就绪'], INVALID_KEY: [400, '请输入有效的 Unsplash Access Key'],
  NO_KEY: [401, '请先保存 Unsplash Access Key'], KEY_REJECTED: [401, 'Unsplash 不接受这枚 Access Key，请检查密钥'],
  RATE_LIMIT: [429, 'Unsplash 请求受限或额度已用尽，请稍后再试'], SEARCH_LIMIT: [429, '已达到本机每小时搜索保护上限，请稍后再试'],
  UPSTREAM: [502, 'Unsplash 暂时不可用，请稍后再试'], NETWORK: [502, '无法连接 Unsplash，请检查网络'],
  TIMEOUT: [504, '请求超时，请稍后重试'], ERROR: [500, '请求失败，请稍后重试'],
}
function fail(code) { throw Object.assign(new Error(errors[code][1]), { code, status: errors[code][0] }) }
function json(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' })
  res.end(JSON.stringify(data))
}
function permittedOrigin(req, peer) {
  const { origin, host, 'sec-fetch-site': site } = req.headers
  if (!host || (site && site !== 'same-origin')) return false
  if (origin === undefined) return req.method === 'GET' || site === 'same-origin' || peer != null
  return origin === `${req.socket?.encrypted ? 'https' : 'http'}://${host}`
}
async function readJson(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) fail('TYPE')
  if (Number(req.headers['content-length']) > LIMIT) fail('LARGE')
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > LIMIT) fail('LARGE')
    chunks.push(chunk)
  }
  let body
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { fail('BAD_JSON') }
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail('BAD_JSON')
  return body
}

// Never construct a download URL from browser input. Preserve the exact query
// returned by Unsplash, but accept only the endpoint for this result's ID.
function validLocation(value, id) {
  const prefix = `${API}/photos/${id}/download?`
  return typeof value === 'string' && value.startsWith(prefix) && value.length > prefix.length &&
    value.length <= 2048 && !/[\s#\\]/.test(value) && !new URL(value).searchParams.has('client_id')
}

export function createHost(ctx, options = {}) {
  const store = createStore(ctx)
  const fetcher = options.fetch || globalThis.fetch
  const clock = options.clock || (() => new Date())
  const targets = new Map()
  let windowStart = Date.now(), searches = 0, generation = 0
  const describe = async () => {
    const date = clock()
    return {
      preferences: await store.record(), key: await store.keyInfo(), date: dateKey(date),
      today: presentPhoto(dailyEntry(date), 'daily'), next: presentPhoto(nextDaily(date), 'daily'),
      curated: CURATED.map(p => presentPhoto(p)),
    }
  }
  const changeKey = async body => {
    if (Object.keys(body).length !== 1) fail('INVALID_KEY')
    if (body.remove === true) await store.keyRemove()
    else await store.keyWrite(body.key)
    generation++
    targets.clear()
    return store.keyInfo()
  }
  const request = async (url, download = false) => {
    const key = await store.keyForRequest()
    if (!key) fail('NO_KEY')
    if (!download) {
      const now = Date.now()
      if (now - windowStart >= HOUR) { windowStart = now; searches = 0 }
      if (searches >= 50) fail('SEARCH_LIMIT')
      searches++
    }
    let response
    try {
      response = await fetcher(url, {
        method: 'GET', redirect: download ? 'manual' : 'error', signal: AbortSignal.timeout(12000),
        headers: { Authorization: `Client-ID ${key}`, 'Accept-Version': 'v1' },
      })
    } catch (err) { fail(err?.name === 'TimeoutError' || err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK') }
    if (!response.ok || download) {
      await response.body?.cancel?.()
      if (response.status === 401) fail('KEY_REJECTED')
      if (response.status === 403 || response.status === 429) fail('RATE_LIMIT')
      if (!response.ok && !(download && response.status >= 300 && response.status < 400)) fail('UPSTREAM')
      return
    }
    let data
    try {
      const text = await response.text()
      if (text.length > 1200000 || text.includes(key)) fail('UPSTREAM')
      data = JSON.parse(text)
    } catch { fail('UPSTREAM') }
    if (!Array.isArray(data?.results)) fail('UPSTREAM')
    return data
  }
  const search = async ({ query, sort = 'latest', page = 1 } = {}) => {
    const q = typeof query === 'string' && query.trim()
    if (!q || q.length > 120 || /[\p{Cc}\p{Cf}]/u.test(q)) fail('BAD_QUERY')
    if (!['latest', 'relevant'].includes(sort)) fail('BAD_SORT')
    if (!Number.isInteger(page) || page < 1 || page > 20) fail('BAD_PAGE')
    const params = new URLSearchParams({ query: q, orientation: 'landscape', content_filter: 'high', per_page: String(PAGE_SIZE), page: String(page), order_by: sort })
    const version = generation
    const data = await request(`${API}/search/photos?${params}`)
    if (version !== generation) fail('NO_KEY')
    const results = []
    for (const item of data.results.slice(0, PAGE_SIZE)) {
      if (!(item?.width >= 1600 && item.height >= 900 && item.width > item.height)) continue
      const entry = normalizeSearchPhoto(item)
      if (!entry) continue
      const photo = presentPhoto(entry, 'search')
      results.push(photo)
      const location = item.links?.download_location
      targets.delete(photo.id)
      if (!validLocation(location, photo.id)) continue
      targets.set(photo.id, { location, remote: photo.remote, expires: Date.now() + HOUR })
      if (targets.size > PAGE_SIZE * 20) targets.delete(targets.keys().next().value)
    }
    const total = Number.isSafeInteger(data.total) && data.total >= 0 ? data.total : 0
    const pages = Number.isSafeInteger(data.total_pages) ? data.total_pages : Math.ceil(total / PAGE_SIZE)
    return { results, page, total, hasMore: page < Math.min(20, pages) }
  }
  const register = async id => {
    if (typeof id !== 'string' || !targets.has(id)) fail('BAD_ID')
    const prefs = await store.record()
    const photo = prefs.pin?.photo
    const target = targets.get(id)
    if (!target || target.expires <= Date.now() || prefs.source !== 'pin' || photo?.source !== 'search' ||
        photo.id !== id || photo.remote !== target.remote) fail('BAD_ID')
    // Consume before awaiting I/O so concurrent clicks cannot double-register.
    targets.delete(id)
    await request(target.location, true)
    return true
  }
  return { store, describe, changeKey, register, search, cleanPin }
}

export const name = 'moodpaper'
export const inject = ['webServer']
export function apply(ctx) {
  ctx.effect(() => {
    const host = createHost(ctx)
    return ctx.webServer.register({
      kind: 'prefix', path: BASE, auth: 'required',
      async handler(req, res, peer) {
        try {
          if (!permittedOrigin(req, peer)) fail('ORIGIN')
          const path = req.url?.split('?')[0]
          if (path === `${BASE}/api/state`) {
            if (req.method !== 'GET') fail('METHOD')
            return json(res, 200, { ok: true, ...(await host.describe()) })
          }
          if (req.method !== 'POST') fail('METHOD')
          const body = await readJson(req)
          switch (path) {
            case `${BASE}/api/prefs`:
              if (Object.keys(body).some(k => k !== 'patch' && k !== 'pin')) fail('BAD_INPUT')
              return json(res, 200, { ok: true, preferences: await host.store.put(body.patch, body.pin) })
            case `${BASE}/api/key`: return json(res, 200, { ok: true, key: await host.changeKey(body) })
            case `${BASE}/api/search`: return json(res, 200, { ok: true, ...(await host.search(body)) })
            case `${BASE}/api/download`:
              if (Object.keys(body).length !== 1) fail('BAD_ID')
              await host.register(body.id)
              return json(res, 200, { ok: true })
            default: fail('NOT_FOUND')
          }
        } catch (err) {
          // Do not reflect arbitrary credential-provider or fetch diagnostics.
          const code = typeof err?.code === 'string' && Object.hasOwn(errors, err.code) ? err.code : 'ERROR'
          const [status, message] = errors[code]
          return json(res, status, { ok: false, code, message })
        }
      },
    })
  }, 'moodpaper: HTTP routes')
}
