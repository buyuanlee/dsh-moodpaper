// Controller for state, theme application and cleanup. Photo URLs are only
// accepted after catalog.js validation; no CSS is built from arbitrary text.
import { buildTheme, extractPalette, sanitizePalette, fallbackPalette } from '../theme.js'
import { validSavedPhoto } from '../catalog.js'
import { dict } from './i18n.js'

const STYLE_ID = 'dsh-moodpaper-style'
export const CSS = `/*MOODPAPER_CSS*/
`
function cssRules(css) {
  // Scoped, prefixed rules are emitted unlayered: a layered plugin rule loses
  // to DSH's unlayered button/input defaults regardless of specificity.
  return css
}
function normalizeLang(lang) { return String(lang || '').toLowerCase().startsWith('zh') ? 'zh' : 'en' }
function errorKey(err) {
  const code = err?.code
  return ({
    NO_KEY: 'needKey', KEY_REJECTED: 'keyError', NO_STORE: 'badInput', BAD_ID: 'badInput',
    BAD_QUERY: 'badInput', BAD_SORT: 'badInput', BAD_PAGE: 'badInput', BAD_INPUT: 'badInput',
    BAD_JSON: 'badInput', ORIGIN: 'requestError', METHOD: 'requestError', NOT_FOUND: 'requestError',
    LARGE: 'badInput', TYPE: 'badInput', ERROR: 'saveError',
    RATE_LIMIT: 'rateError', SEARCH_LIMIT: 'rateError',
    TIMEOUT: 'upstreamError', NETWORK: 'upstreamError', UPSTREAM: 'upstreamError',
  })[code] || 'saveError'
}
export function mount(ctx) {
  let disposed = false
  let hideTimer = null, toastTimer = null, prefsTimer = null
  let bootId = 0, searchRun = 0, envSig = '', lastSample = ''
  let queuedPrefs = null
  const sampled = new Map()
  let phase = 'idle'
  const subs = new Set()
  const snap = () => ({ state: state.value, phase, toast: state.toast, lang: state.lang, env: state.env, results: state.results, query: state.query, searchState: state.searchState, searchError: state.searchError, hasMore: state.hasMore, keyDraft: state.keyDraft, keyError: state.keyError, pendingId: state.pendingId, confirmRemove: state.confirmRemove, sampling: state.sampling })
  const state = {
    value: { enabled: true, source: 'daily', pin: null, veil: 30, sidebarOpacity: 72, chatOpacity: 72, blur: 0, revision: 0 },
    env: null, lang: 'zh', toast: '', results: [], query: '', searchState: 'idle', searchError: '', hasMore: false, keyDraft: '', keyError: '', pendingId: null, confirmRemove: false, sampling: false,
  }
  const notify = () => { cachedSnap = snap(); if (!disposed) for (const fn of subs) fn() }
  let cachedSnap = snap()
  const set = patch => { Object.assign(state, patch); notify() }
  let t = key => dict[normalizeLang(state.lang)][key] ?? dict.zh[key] ?? key
  const langOf = () => normalizeLang(state.lang)
  const say = key => { clearTimeout(toastTimer); set({ toast: t(key) }); toastTimer = setTimeout(() => { set({ toast: '' }) }, 3600) }
  async function api(route, body, signal) {
    const res = await fetch(`/moodpaper/api/${route}`, { method: body === undefined ? 'GET' : 'POST', credentials: 'same-origin', headers: body === undefined ? undefined : { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), signal })
    let data; try { data = await res.json() } catch { throw Object.assign(new Error('bad response'), { code: 'UPSTREAM' }) }
    if (!res.ok || data.ok === false) throw Object.assign(new Error(data.message || 'request failed'), { code: data.code || 'UPSTREAM', status: res.status })
    return data
  }
  const activePhoto = (prefs = state.value, env = state.env) => {
    if (!prefs.enabled) return null
    if (prefs.source === 'pin' && prefs.pin?.photo) return { ...prefs.pin.photo, daily: false }
    return env?.today || null
  }
  function paintStylesheet(root, built, prefs) {
    let style = document.getElementById(STYLE_ID)
    if (!style) { style = document.createElement('style'); style.id = STYLE_ID; document.head.appendChild(style) }
    let scoped = ''
    if (built && prefs.enabled) {
      // The variables are scoped to the active state; no user text enters CSS.
      const vars = `--mp-tint:${built.style.tintLight};--mp-accent:${built.style.accentLight};--mp-accent-fill:${built.style.accentFillLight};--mp-wash:${built.style.washLight};--mp-veil:${(prefs.veil / 100).toFixed(2)};--mp-blur:${prefs.blur}px;`
      const varsDark = `--mp-tint:${built.style.tintDark};--mp-accent:${built.style.accentDark};--mp-accent-fill:${built.style.accentFillDark};--mp-wash:${built.style.washDark}`
      scoped = `html[data-moodpaper="on"]{${vars}}html[data-moodpaper="on"][data-mp-dark="1"]{${varsDark}}`
    }
    style.textContent = scoped + cssRules(CSS.replace('/*MOODPAPER_CSS*/', ''))
  }
  function applyTheme() {
    const root = typeof document !== 'undefined' ? document.documentElement : null
    if (!root) return
    const env = state.env, prefs = state.value, active = activePhoto(prefs, env)
    // The stylesheet is needed for the settings card even when wallpaper is
    // off. Disabling removes only the atmosphere tokens and variables.
    if (!active || !prefs.enabled || !env?.active) {
      if (themeDisposer) { try { themeDisposer() } catch { /* already disposed */ } themeDisposer = null }
      delete root.dataset.moodpaper
      delete root.dataset.mpDark
      paintStylesheet(root, null, prefs)
      return
    }
    const accentSource = prefs.source === 'pin' ? prefs.pin : sampled.get(active.id)
    const palette = sanitizePalette(accentSource?.palette) || fallbackPalette(active.tone)
    const built = buildTheme(palette, { veil: prefs.veil, sidebarOpacity: prefs.sidebarOpacity, chatOpacity: prefs.chatOpacity })
    try {
      // DSH composes {light,dark} overrides and emits theme/change. The
      // disposer is idempotent; installing must not mutate the host theme file.
      const nextDisposer = ctx.theme.overrideTokens('dsh-moodpaper', built.tokens)
      if (typeof nextDisposer === 'function') { if (themeDisposer) themeDisposer(); themeDisposer = nextDisposer }
      paintStylesheet(root, built, prefs)
      root.dataset.moodpaper = 'on'
      root.dataset.mpDark = state.env?.active?.colorScheme === 'dark' ? '1' : '0'
    } catch (err) {
      console.error('[moodpaper] applyTheme', err)
      if (themeDisposer) { try { themeDisposer() } catch { /* already disposed */ } themeDisposer = null }
      delete root.dataset.moodpaper
      paintStylesheet(root, null, prefs)
    }
  }
  let themeDisposer = null
  function removeTheme() {
    if (themeDisposer) { try { themeDisposer() } catch { /* already disposed */ } themeDisposer = null }
    if (typeof document !== 'undefined') { delete document.documentElement.dataset.moodpaper; delete document.documentElement.dataset.mpDark }
  }
  function syncEnvironment(snapshot) {
    // Overriding semantic tokens emits theme/change too. Only act when the
    // actual built-in mode/theme changed, never on our own echo.
    const sig = `${snapshot?.preference}|${snapshot?.active?.id}|${snapshot?.active?.colorScheme}`
    state.env = { ...(state.env || {}), active: snapshot?.active, preference: snapshot?.preference }
    if (sig !== envSig) { envSig = sig; applyTheme(); ensureDailySample(); notify() }
  }
  async function loadState(silent = false) {
    const my = ++bootId
    if (!silent) phase = 'loading'
    try {
      const data = await api('state')
      if (disposed || my !== bootId) return
      const enrichment = Object.fromEntries(data.curated.map(p => [p.id, { ...p, source: p.id === data.today.id ? 'daily' : p.source }]))
      phase = 'ready'; set({ value: data.preferences }); state.env = { ...(state.env || {}), today: enrichment[data.today.id] || data.today, next: enrichment[data.next.id] || data.next, date: data.date, curated: data.curated, key: data.key }
      applyTheme(); notify()
      ensureDailySample()
    } catch (err) { console.error('[moodpaper] state', err); if (disposed || my !== bootId) return; phase = 'error'; notify() }
  }
  async function update(patch, pin) {
    clearTimeout(prefsTimer); prefsTimer = null; queuedPrefs = null
    const previous = state.value
    try {
      const data = await api('prefs', { patch, ...(pin !== undefined ? { pin } : {}) })
      state.value = data.preferences; applyTheme(); ensureDailySample(); notify(); return true
    } catch (err) { state.value = previous; applyTheme(); set({ toast: t(errorKey(err)) }); notify(); return false }
  }
  function setAtmosphere(patch) {
    // Ranges paint immediately, while host persistence is coalesced so a drag
    // never turns into dozens of credential-document writes.
    state.value = { ...state.value, ...patch }
    applyTheme(); notify()
    queuedPrefs = { ...(queuedPrefs || {}), ...patch }
    clearTimeout(prefsTimer)
    prefsTimer = setTimeout(() => {
      const next = queuedPrefs; queuedPrefs = null; prefsTimer = null
      if (next) update(next)
    }, 220)
  }
  const toggle = async on => { if (await update({ enabled: on })) say(on ? 'successSave' : 'successOff') }
  async function snapshotImage(img) {
    // Draw the already-CORS-loaded wallpaper down to an in-memory thumbnail.
    // No pixel buffer, image bytes or key ever goes to a server of ours.
    if (img.decode) {
      try { await img.decode() } catch { /* fall back to onload dimensions if decode rejects */ }
    }
    if (!img.naturalWidth || !img.naturalHeight) throw new Error('empty')
    const width = 96, height = Math.max(1, Math.round(width * img.naturalHeight / img.naturalWidth))
    let canvas, g
    if (typeof OffscreenCanvas !== 'undefined') {
      canvas = new OffscreenCanvas(width, height)
      g = canvas.getContext('2d', { willReadFrequently: true })
    } else {
      canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height
      g = canvas.getContext('2d', { willReadFrequently: true })
    }
    if (!g) throw new Error('Canvas unavailable')
    g.drawImage(img, 0, 0, width, height)
    return extractPalette(g.getImageData(0, 0, width, height).data, width, height)
  }
  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      let settled = false
      const done = fn => arg => { if (settled) return; settled = true; clearTimeout(timer); fn(arg) }
      const timer = setTimeout(() => { img.src = ''; done(reject)(new Error('timeout')) }, 12000)
      img.crossOrigin = 'anonymous'
      img.decoding = 'async'
      img.referrerPolicy = 'no-referrer'
      img.onload = () => done(resolve)(img)
      img.onerror = () => done(reject)(new Error('image'))
      img.src = url
    })
  }
  async function samplePhoto(photo) {
    // Sample from the 640px CORS thumbnail first (already cached in Gallery/Search),
    // falling back to the full wallpaper URL if needed.
    const urls = [photo.thumb, photo.url].filter((u, i, a) => typeof u === 'string' && a.indexOf(u) === i)
    let lastErr
    for (const url of urls) {
      try { return await snapshotImage(await loadImage(url)) } catch (err) { lastErr = err }
    }
    throw lastErr || new Error('image')
  }
  async function ensureDailySample() {
    const prefs = state.value, active = activePhoto(prefs, state.env)
    if (!prefs.enabled || !active || prefs.source !== 'daily' || sampled.has(active.id)) return
    const key = active.id + '|' + (active.thumb || active.url)
    if (lastSample === key) return
    lastSample = key
    set({ sampling: true })
    try {
      const palette = await samplePhoto(active)
      sampled.set(active.id, { palette }); set({ sampling: false }); applyTheme()
    } catch { if (lastSample === key) lastSample = ''; set({ sampling: false }); notify() }
  }
  async function pinPhoto(photo) {
    if (!validSavedPhoto(photo)) return
    if (state.pendingId) return
    const savedPhoto = { ...photo, source: photo.source || 'search' }
    const cached = sampled.get(photo.id)?.palette
    const fallback = sanitizePalette(cached) || fallbackPalette(photo.tone)
    // Selection never depends on canvas support or a warm CDN: the photo is
    // saved with a tone-based palette first, then upgraded in the background.
    if (!(await update({ enabled: true, source: 'pin' }, { photo: savedPhoto, palette: fallback }))) return
    say('successPin')
    if (photo.source === 'search') api('download', { id: photo.id }).catch(() => {})
    if (cached) return
    set({ pendingId: photo.id })
    try {
      const palette = await samplePhoto(photo)
      sampled.set(photo.id, { palette })
      await update({ source: 'pin' }, { photo: savedPhoto, palette })
    } catch { say('fallback') }
    finally { set({ pendingId: null }) }
  }
  async function useDaily() { if (await update({ enabled: true, source: 'daily' })) say('successDaily') }
  async function resetAppearance() { if (await update({ enabled: false, source: 'daily', veil: 30, sidebarOpacity: 72, chatOpacity: 72, blur: 0 }, null)) say('successReset') }
  async function saveKey() {
    set({ keyError: '' })
    try { const data = await api('key', { key: state.keyDraft }); state.keyDraft = ''; state.env.key = data.key; say('saved'); notify() }
    catch (err) { set({ keyError: t(errorKey(err)) }); notify() }
  }
  async function removeKey() { try { const data = await api('key', { remove: true }); state.env.key = data.key; set({ confirmRemove: false, results: [], searchState: 'idle', keyDraft: '' }); say('successSave') } catch { set({ confirmRemove: false }); say('badInput') } }
  async function search(more = false) {
    if (state.searchState === 'loading') return
    const query = state.query.trim(); if (!query) return
    const page = more ? (state.pageFailed && state.lastSearch?.page || (state.lastSearch?.page || 1)) + 1 : 1
    const run = ++searchRun
    set({ searchState: 'loading', searchError: '' })
    try {
      const data = await api('search', { query, page, sort: 'relevant' })
      if (disposed || run !== searchRun || state.query.trim() !== query) return
      const added = data.results.map(p => ({ ...p, _page: page }))
      set({ results: more ? [...state.results, ...added] : added, hasMore: data.hasMore, searchState: 'done', lastSearch: { query, page }, pageFailed: 0 })
    } catch (err) { if (run === searchRun) set({ searchError: t(errorKey(err)), searchState: 'error', pageFailed: page, lastSearch: { query, page: Math.max(1, page - 1) } }) }
  }
  function dispose() {
    disposed = true; bootId++; clearTimeout(toastTimer); clearTimeout(hideTimer); clearTimeout(prefsTimer); removeTheme(); root.unmount?.(); subs.clear()
  }
  let reactRoot = null
  const root = {
    dispose() { dispose() }, subscribe(fn) { subs.add(fn); return () => subs.delete(fn) }, snap: () => cachedSnap, get t() { return t }, get lang() { return langOf() },
    actions: { toggle, update, setAtmosphere, pinPhoto, useDaily, resetAppearance, saveKey, removeKey, search, retrySearch() { search(state.pageFailed > 1) }, setQuery(q) { searchRun++; if (state.query !== q) { state.query = q; if (state.searchState === 'loading') state.searchState = 'idle'; notify() } }, setKeyDraft(q) { set({ keyDraft: q }) }, setConfirmRemove(v) { set({ confirmRemove: v }) }, clearKeyError() { set({ keyError: '' }) }, activePhoto },
  }
  // Environment is live, including system dark/light preference changes and fonts.
  let offTheme = null
  if (ctx.inject) ctx.inject(['theme'], c => {
    offTheme = c.on?.('theme/change', snapshot => syncEnvironment(snapshot))
    syncEnvironment(c.theme.getTheme())
    return () => { if (typeof offTheme === 'function') offTheme(); else offTheme?.() }
  })
  let offLocale = null
  if (ctx.inject) ctx.inject(['locale'], c => {
    const syncLang = () => { state.lang = normalizeLang(c.locale?.getSnapshot?.().active || navigator.language); notify() }
    syncLang()
    const off = c.locale?.subscribe?.(syncLang) || c.on?.('locale/change', syncLang)
    return () => { if (typeof off === 'function') off(); else off?.() }
  })
  let disposeHost = () => { offTheme?.(); offLocale?.() }
  const origDispose = root.dispose
  root.dispose = () => {
    if (disposed) return
    try { disposeHost?.() } finally {
      origDispose(); removeTheme()
      document.getElementById(STYLE_ID)?.remove()
    }
  }
  // Keep every live React hook local to the subscription boundary. Store stable.
  loadState()
  if (ctx.effect) ctx.effect(() => () => { disposeHost?.(); root.dispose?.() }, 'moodpaper: lifecycle')
  return root
}
