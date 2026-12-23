// Plugin-owned DSH records. Only the Host can read the Unsplash key.
import { cleanPhoto } from './catalog.js'
import { sanitizePalette } from './theme.js'

export const PROFILE_KEY = 'dsh-moodpaper/preferences'
export const ACCESS_KEY = 'dsh-moodpaper/unsplash'
export const DEFAULT = Object.freeze({ enabled: true, source: 'daily', pin: null, veil: 30, sidebarOpacity: 72, chatOpacity: 72, blur: 0, revision: 0 })
const range = (n, max, min = 0) => Number.isFinite(n) && n >= min && n <= max
const fields = {
  enabled: x => typeof x === 'boolean',
  source: x => x === 'daily' || x === 'pin',
  veil: x => range(x, 70),
  sidebarOpacity: x => range(x, 100, 15),
  chatOpacity: x => range(x, 100, 15),
  blur: x => range(x, 16),
}
const fail = code => { throw Object.assign(new Error(code), { code }) }
export function cleanPin(raw) {
  const photo = cleanPhoto(raw?.photo)
  const palette = sanitizePalette(raw?.palette)
  if (!photo || !palette || !range(raw.palette.hue, 360) ||
      !['saturation', 'lightness', 'brightness', 'colorfulness'].every(k => range(raw.palette[k], 1))) return null
  return { photo, palette }
}
export function cleanPrefs(raw) {
  const prefs = { ...DEFAULT, pin: cleanPin(raw?.pin) }
  for (const [k, validate] of Object.entries(fields)) if (validate(raw?.[k])) prefs[k] = raw[k]
  // Migrate v0.1.0 records that only stored `veil` so both areas stay consistent.
  if (raw && raw.sidebarOpacity === undefined && fields.veil(raw.veil)) prefs.sidebarOpacity = Math.round(62 + (raw.veil / 70) * 24)
  if (raw && raw.chatOpacity === undefined && fields.veil(raw.veil)) prefs.chatOpacity = Math.round(62 + (raw.veil / 70) * 24)
  if (!prefs.pin) prefs.source = 'daily'
  if (Number.isSafeInteger(raw?.revision) && raw.revision >= 0) prefs.revision = raw.revision
  return prefs
}
const preferences = record => cleanPrefs(record?.kind === 'grant' ? record.payload : null)
const validKey = value => typeof value === 'string' && /^[\x21-\x7e]{1,200}$/.test(value)

export function createStore(ctx) {
  const service = () => ctx.get('credentials')
  const required = () => service() ?? fail('NO_STORE')
  const record = async () => preferences(await service()?.readRecord(PROFILE_KEY))
  const put = async (patch, pin) => {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch) ||
        Object.entries(patch).some(([k, v]) => !Object.hasOwn(fields, k) || !fields[k](v))) fail('BAD_INPUT')
    const cleaned = pin == null ? pin : cleanPin(pin) ?? fail('BAD_INPUT')
    // The merge AND revision increment must run under the same credential lock.
    const saved = await required().modifyRecord(PROFILE_KEY, async current => {
      const old = preferences(current)
      const payload = { ...old, ...patch, revision: old.revision + 1 }
      if (cleaned !== undefined) payload.pin = cleaned
      if (cleaned === null && patch.source === undefined) payload.source = 'daily'
      if (payload.source === 'pin' && !payload.pin) fail('BAD_INPUT')
      if (!Number.isSafeInteger(payload.revision)) fail('BAD_INPUT')
      return { kind: 'grant', payload }
    })
    if (saved?.kind !== 'grant') fail('NO_STORE')
    return preferences(saved)
  }
  const keyInfo = async () => {
    const info = await service()?.describeRecord(ACCESS_KEY)
    return { configured: info?.configured === true && info.kind === 'api-key', writable: info?.writable === true, store: !!info }
  }
  const keyWrite = async raw => {
    const key = typeof raw === 'string' && raw.trim()
    if (!validKey(key)) fail('INVALID_KEY')
    await required().modifyRecord(ACCESS_KEY, async () => ({ kind: 'api-key', key }))
  }
  const keyForRequest = async () => {
    const hit = await required().readRecord(ACCESS_KEY)
    return hit?.kind === 'api-key' && validKey(hit.key) ? hit.key : null
  }
  const keyRemove = async () => required().deleteRecord(ACCESS_KEY)
  return { record, put, keyInfo, keyWrite, keyForRequest, keyRemove }
}
