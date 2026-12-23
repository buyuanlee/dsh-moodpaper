// Pure, dependency-free colour maths shared by the wallpaper worker and tests.
// The palette comes from image pixels, never from user-supplied CSS.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const byte = v => Math.round(clamp(v, 0, 255))
const WHITE = [253, 252, 248]
const INK = [19, 23, 29]
const NIGHT = [13, 17, 24]

export function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  const l = (max + min) / 2
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(h * 60 + 360) % 360, s, l]
}
export function hslToRgb([h, s, l]) {
  s = clamp(s, 0, 1); l = clamp(l, 0, 1)
  const k = n => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))
  return [f(0) * 255, f(8) * 255, f(4) * 255].map(byte)
}
export const mix = (a, b, t) => a.map((v, i) => byte(v * (1 - t) + b[i] * t))
export const hex = rgb => '#' + rgb.map(v => byte(v).toString(16).padStart(2, '0')).join('')
export const rgba = (rgb, alpha) => `rgba(${rgb.map(byte).join(',')},${clamp(alpha, 0, 1).toFixed(3)})`
export const luminance = rgb => {
  const srgb = rgb.map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return srgb[0] * 0.2126 + srgb[1] * 0.7152 + srgb[2] * 0.0722
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
/** Raise a colour against opposite until the requested WCAG contrast is met. */
function readable(colour, against, ratio) {
  const target = against === WHITE || luminance(against) > 0.2 ? [0, 0, 0] : [255, 255, 255]
  let result = colour
  for (let i = 0; i < 32 && contrast(result, against) < ratio; i++) result = mix(result, target, 0.055)
  return result
}

/**
 * Select a colour by salience rather than by pixels of skin or UI chrome.
 * Most gray pixels only contribute to the tint; a clustered, vivid region
 * becomes the accent. RGBA pixels come from a 96×64 canvas, held in memory.
 */
export function extractPalette(rgbaPixels, width, height) {
  if (!rgbaPixels || width < 1 || height < 1 || rgbaPixels.length < width * height * 4) {
    throw new Error('extractPalette needs non-empty RGBA pixels')
  }
  const bins = Array.from({ length: 24 }, () => ({ weight: 0, r: 0, g: 0, b: 0, n: 0 }))
  let total = 0, tr = 0, tg = 0, tb = 0, gray = 0, chroma = 0
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4
    if (rgbaPixels[i + 3] < 180) continue
    const rgb = [rgbaPixels[i], rgbaPixels[i + 1], rgbaPixels[i + 2]]
    const [h, s, l] = rgbToHsl(rgb)
    total++; tr += rgb[0]; tg += rgb[1]; tb += rgb[2]; gray += l; chroma += s
    if (l < 0.018 || l > 0.982) continue
    const center = 1 - 0.30 * Math.hypot(x / width - .5, y / height - .5)
    const mid = 0.35 + Math.exp(-(((l - .48) / .27) ** 2))
    const bin = bins[Math.floor(h / 15) % 24]
    const weight = (0.06 + s ** 1.4) * mid * center
    bin.weight += weight; bin.n++; bin.r += rgb[0] * weight; bin.g += rgb[1] * weight; bin.b += rgb[2] * weight
  }
  if (!total) throw new Error('The image has no visible pixels')
  let accentBin = 0, accentScore = -1
  for (let i = 0; i < 24; i++) {
    // Smooth across hue neighbours so a sunset straddling two bins is not split.
    const score = bins[i].weight + .45 * bins[(i + 23) % 24].weight + .45 * bins[(i + 1) % 24].weight
    if (score > accentScore) { accentScore = score; accentBin = i }
  }
  const mean = [tr / total, tg / total, tb / total].map(byte)
  const pick = [bins[accentBin], bins[(accentBin + 1) % 24], bins[(accentBin + 23) % 24]].filter(b => b.n > 0)
  const w = pick.reduce((a, v) => a + v.weight, 0)
  const dominant = w > 0 ? pick.reduce((a, v) => ({ r: a.r + v.r, g: a.g + v.g, b: a.b + v.b }), { r: 0, g: 0, b: 0 }) : null
  const tone = dominant ? [dominant.r / w, dominant.g / w, dominant.b / w].map(byte) : mean
  // A fully neutral grey has no meaningful hue. Default to the cool slate of sea fog.
  let [h] = rgbToHsl(tone)
  const [mh, ms] = rgbToHsl(mean)
  if (rgbToHsl(tone)[1] < .025) h = ms > .025 ? mh : 210
  return {
    dominant: tone, mean, hue: Math.round(h), saturation: +(chroma / total).toFixed(3),
    lightness: +(gray / total).toFixed(3), colorfulness: +(chroma / total).toFixed(3), brightness: +(gray / total).toFixed(3),
  }
}

export function sanitizePalette(value) {
  if (!value || typeof value !== 'object') return null
  const valid = v => Array.isArray(v) && v.length === 3 && v.every(x => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 255)
  if (!valid(value.dominant) || !valid(value.mean)) return null
  if (![value.hue, value.saturation, value.lightness, value.colorfulness, value.brightness].every(x => typeof x === 'number' && Number.isFinite(x))) return null
  return sanitized(value)
}
function sanitized(value) {
  return {
    dominant: value.dominant.map(byte), mean: value.mean.map(byte),
    hue: clamp(value.hue, 0, 360), saturation: clamp(value.saturation, 0, 1), lightness: clamp(value.lightness, 0, 1),
    colorfulness: clamp(value.colorfulness, 0, 1), brightness: clamp(value.brightness, 0, 1),
  }
}
export function fallbackPalette(tone) {
  const rgb = Array.isArray(tone) && tone.length === 3 ? tone.map(byte) : [108, 128, 144]
  const [h, s] = rgbToHsl(rgb)
  return { dominant: rgb, mean: rgb, hue: h, saturation: s, lightness: .45, colorfulness: s, brightness: .45 }
}

function accents(palette) {
  const [dh, ds] = rgbToHsl(palette.dominant)
  const [mh, ms] = rgbToHsl(palette.mean)
  // Grey photographs still lend their temperature (warm sand / cool sea).
  // Pure neutrals use the same cool slate rather than an accidental red at hue 0.
  const h = ds > .035 ? dh : ms > .035 ? mh : 210
  const s = clamp(Math.max(ds * 1.05, ms * .85) + .18, .26, .68)
  const light = hslToRgb([h, s, .385])
  const dark = hslToRgb([h, s * .92, .72])
  const ink = readable(light, WHITE, 4.8)
  const onInk = WHITE
  const lightFill = readable(light, onInk, 4.9)
  const onDarkFill = [17, 22, 28]
  const darkFill = hslToRgb([h, s * .90, .74])
  const darkInk = readable(darkFill, [NIGHT[0], NIGHT[1], NIGHT[2]], 4.8)
  return {
    light: { text: ink, fill: lightFill, fillHover: mix(lightFill, [0, 0, 0], .07), onFill: onInk },
    dark: { text: darkInk, fill: readable(darkFill, onDarkFill, 5.4), fillHover: mix(darkFill, WHITE, .12), onFill: onDarkFill },
  }
}

/**
 * Returns the token pairs expected by `theme.overrideTokens(source, tokens)`.
 * Every value is { light, dark }. No value is accepted from the client without
 * passing through sanitizePalette first.
 */
export function buildTheme(rawPalette, options = 32) {
  const palette = sanitizePalette(rawPalette) || fallbackPalette()
  const opts = typeof options === 'object' && options !== null ? options : { veil: options }
  const t = clamp(Number(opts.veil ?? 30) || 0, 0, 70) / 100
  const fallbackAlpha = 0.62 + t * 0.24
  const sAlpha = Number.isFinite(opts.sidebarOpacity) ? clamp(opts.sidebarOpacity, 15, 100) / 100 : fallbackAlpha
  const cAlpha = Number.isFinite(opts.chatOpacity) ? clamp(opts.chatOpacity, 15, 100) / 100 : fallbackAlpha
  const tone = mix(palette.mean, palette.dominant, .22)
  const accent = accents(palette)
  const lightInk = readable(mix(INK, tone, .08), [249, 247, 242], 13)
  const lightInk2 = readable(mix(lightInk, [96, 106, 112], .34), [150, 152, 150], 4.6)
  const darkInk = readable(mix([248, 246, 241], tone, .04), [23, 27, 36], 12)
  const darkInk2 = readable(mix(darkInk, [166, 178, 187], .42), [100, 102, 101], 4.6)
  const aL = accent.light.fill, aD = accent.dark.fill
  const surfaceLift = clamp((cAlpha - 0.15) / 0.85, 0, 1)

  const L = {
    bgBase: rgba(mix(tone, WHITE, .88), cAlpha),
    sidebar: rgba(mix(tone, WHITE, .80), sAlpha),
    clear: rgba(WHITE, 0),
    layer1: rgba(mix(tone, WHITE, .91), clamp(.72 + surfaceLift * .24, .72, .96)),
    layer2: rgba(mix(tone, WHITE, .95), clamp(.82 + surfaceLift * .15, .82, .97)),
    layer3: rgba(mix(tone, WHITE, .975), clamp(.88 + surfaceLift * .10, .88, .98)),
    module: rgba(mix(tone, WHITE, .865), clamp(.74 + surfaceLift * .21, .74, .95)),
    input: rgba(mix(tone, WHITE, .975), clamp(.82 + surfaceLift * .15, .82, .97)),
    bubble: rgba(mix(mix(tone, WHITE, .92), aL, .09), clamp(.74 + surfaceLift * .22, .74, .96)),
    card: rgba(mix(tone, WHITE, .94), clamp(.78 + surfaceLift * .19, .78, .97)),
    setting: rgba(mix(tone, WHITE, .96), clamp(.84 + surfaceLift * .14, .84, .98)),
    code: rgba(mix(tone, WHITE, .89), clamp(.76 + surfaceLift * .20, .76, .96)),
    ghost: rgba(aL, .12 + surfaceLift * .07),
    ghostHover: rgba(aL, .19 + surfaceLift * .06),
    hover: rgba(aL, .08 + surfaceLift * .045),
    border1: rgba(mix(tone, INK, .36), .14),
    border2: rgba(mix(tone, INK, .45), .22),
    ink: hex(lightInk), ink2: hex(lightInk2),
  }
  const D = {
    bgBase: rgba(mix(tone, NIGHT, .86), cAlpha),
    sidebar: rgba(mix(tone, NIGHT, .86), sAlpha),
    clear: rgba(NIGHT, 0),
    layer1: rgba(mix(tone, NIGHT, .85), clamp(.72 + surfaceLift * .24, .72, .96)),
    layer2: rgba(mix(tone, [24, 28, 37], .84), clamp(.82 + surfaceLift * .15, .82, .97)),
    layer3: rgba(mix(tone, [31, 35, 44], .83), clamp(.88 + surfaceLift * .10, .88, .98)),
    module: rgba(mix(tone, NIGHT, .85), clamp(.74 + surfaceLift * .21, .74, .95)),
    input: rgba(mix(tone, [22, 26, 35], .86), clamp(.82 + surfaceLift * .15, .82, .97)),
    bubble: rgba(mix(mix(tone, [25, 29, 38], .88), aD, .15), clamp(.74 + surfaceLift * .22, .74, .96)),
    card: rgba(mix(tone, [23, 27, 36], .85), clamp(.78 + surfaceLift * .19, .78, .97)),
    setting: rgba(mix(tone, [25, 29, 38], .87), clamp(.84 + surfaceLift * .14, .84, .98)),
    code: rgba(mix(tone, NIGHT, .88), clamp(.76 + surfaceLift * .20, .76, .96)),
    ghost: rgba(aD, .15 + surfaceLift * .09),
    ghostHover: rgba(aD, .22 + surfaceLift * .08),
    hover: rgba(aD, .09 + surfaceLift * .06),
    border1: rgba(mix(tone, WHITE, .72), .16),
    border2: rgba(mix(tone, WHITE, .82), .25),
    ink: hex(darkInk), ink2: hex(darkInk2),
  }
  // Only semantic tokens exposed by the installed DSH theme are overridden.
  // Override sidebar tint & wash tokens as well so macOS vibrancy layers match
  // the configured sidebar opacity instead of halving it.
  const map = {
    '--dsw-alias-bg-base': ['bgBase', 'bgBase'], '--dsw-alias-bg-layer-1': ['layer1', 'layer1'],
    '--dsw-alias-bg-layer-2': ['layer2', 'layer2'], '--dsw-alias-bg-layer-3': ['layer3', 'layer3'],
    '--dsw-alias-bg-module-platform': ['module', 'module'], '--dsw-specific-sidebar-fill': ['sidebar', 'sidebar'],
    '--dsw-specific-sidebar-tint': ['sidebar', 'sidebar'],
    '--dsw-specific-sidebar-wash-top': ['clear', 'clear'],
    '--dsw-specific-sidebar-wash-bottom': ['clear', 'clear'],
    '--dsw-specific-input-major': ['input', 'input'], '--dsw-specific-bubble': ['bubble', 'bubble'],
    '--dsw-alias-card-fill': ['card', 'card'], '--dsw-alias-settings-card-fill': ['setting', 'setting'],
    '--dsw-alias-markdown-code-block': ['code', 'code'], '--dsw-alias-button-ghost-active-fill': ['ghost', 'ghost'],
    '--dsw-alias-button-ghost-active-hover': ['ghostHover', 'ghostHover'], '--dsw-alias-interactive-bg-hover': ['hover', 'hover'],
    '--dsw-alias-border-l1': ['border1', 'border1'], '--dsw-alias-border-l2': ['border2', 'border2'],
    '--dsw-alias-label-primary': ['ink', 'ink'], '--dsw-alias-label-secondary': ['ink2', 'ink2'],
  }
  const tokens = {}
  for (const [name, [light, dark]] of Object.entries(map)) tokens[name] = { light: L[light], dark: D[dark] }
  const accentTokens = ['--dsw-alias-link', '--dsw-alias-brand-text']
  for (const name of accentTokens) tokens[name] = { light: hex(accent.light.text), dark: hex(accent.dark.text) }
  tokens['--dsw-alias-button-primary-fill'] = { light: hex(aL), dark: hex(aD) }
  tokens['--dsw-alias-button-primary-hover'] = { light: hex(accent.light.fillHover), dark: hex(accent.dark.fillHover) }
  tokens['--dsw-alias-button-primary-dimmed'] = { light: rgba(aL, .42), dark: rgba(aD, .42) }
  tokens['--dsw-alias-label-on-color'] = { light: hex(accent.light.onFill), dark: hex(accent.dark.onFill) }
  tokens['--dsw-alias-button-ghost-active-border'] = { light: rgba(aL, .28), dark: rgba(aD, .32) }

  const ui = {
    light: {
      accent: hex(accent.light.text), accentFill: hex(aL), onAccent: accent.light.onFill,
      ink: hex(lightInk), muted: hex(lightInk2), surface: L.card, soft: L.layer2, border: L.border2,
      accentSoft: rgba(aL, .115), shadow: rgba(mix(tone, INK, .55), .14), scrim: rgba(INK, .55),
    },
    dark: {
      accent: hex(accent.dark.text), accentFill: hex(aD), onAccent: accent.dark.onFill,
      ink: hex(darkInk), muted: hex(darkInk2), surface: D.card, soft: D.layer2, border: D.border2,
      accentSoft: rgba(aD, .16), shadow: rgba([0, 0, 0], .30), scrim: rgba(NIGHT, .68),
    },
  }
  const style = {
    accentLight: hex(accent.light.text), accentDark: hex(accent.dark.text),
    accentFillLight: hex(aL), accentFillDark: hex(aD),
    tintLight: hex(mix(tone, WHITE, .84)), tintDark: hex(mix(tone, NIGHT, .83)),
    washLight: rgba(mix(tone, WHITE, .86), .08), washDark: rgba(mix(tone, NIGHT, .86), .16),
    inkLight: L.ink, inkDark: D.ink, ui,
  }
  return { tokens, style }
}
