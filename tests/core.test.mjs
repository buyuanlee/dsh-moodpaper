import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildTheme, extractPalette, fallbackPalette, sanitizePalette,
} from '../src/theme.js'
import {
  CDN, CURATED, dailyEntry, dateKey, nextDaily, parsePhotoReference,
  presentPhoto, safeRemoteImage, validSavedPhoto,
} from '../src/catalog.js'

const color = value => {
  if (typeof value !== 'string') return null
  if (/^#[0-9a-f]{6}$/i.test(value)) return [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16))
  const m = /^rgba?\((\d+),(\d+),(\d+)(?:,([\d.]+))?\)$/.exec(value)
  return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null
}
const luminance = rgb => {
  const [r, g, b] = rgb.slice(0, 3).map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}
const onCanvas = (rgba, backdrop) => {
  if (!rgba || rgba.length === 3) return rgba
  const alpha = rgba[3]
  return rgba.slice(0, 3).map((v, i) => Math.round(v * alpha + backdrop[i] * (1 - alpha)))
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const token = (built, name, mode) => color(built.tokens[name][mode])

test('catalog carries enough reviewed, distinct photographs with attribution', () => {
  assert.ok(CURATED.length >= 24)
  assert.equal(new Set(CURATED.map(p => p.id)).size, CURATED.length)
  assert.equal(new Set(CURATED.map(p => p.slug)).size, CURATED.length)
  for (const photo of CURATED) {
    assert.match(photo.id, /^[A-Za-z0-9_-]{11}$/)
    assert.match(photo.slug, /^photo-[a-zA-Z0-9_-]{10,150}$/)
    assert.ok(photo.width >= 1600 && photo.height >= 900 && photo.width > photo.height)
    assert.ok(photo.credit.name.length > 0 && photo.credit.url.includes('unsplash.com/@'))
    const remote = safeRemoteImage(CDN + photo.slug)
    assert.equal(remote, `${CDN}${photo.slug}`)
    const presented = presentPhoto(photo)
    assert.ok(validSavedPhoto(presented))
    assert.equal(presented.credit.name, photo.credit.name)
    assert.ok(presented.pageUrl.startsWith('https://unsplash.com/photos/'))
    assert.equal(new URL(presented.pageUrl).searchParams.get('utm_source'), 'moodpaper')
  }
})

test('daily rotation reaches each curated photograph exactly once per cycle', () => {
  const start = new Date(2026, 0, 1, 12)
  const seen = new Set()
  for (let i = 0; i < CURATED.length; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12)
    const photo = dailyEntry(date)
    assert.ok(photo)
    seen.add(photo.id)
    assert.equal(dateKey(date), `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`)
    assert.equal(nextDaily(date, CURATED.length).id, photo.id)
  }
  assert.equal(seen.size, CURATED.length)
})

test('palette extraction ignores transparency and returns a bounded palette', () => {
  const width = 16, height = 8
  const pixels = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4
    pixels[i] = 60 + x * 9
    pixels[i + 1] = 90 + y * 7
    pixels[i + 2] = 160 + x * 2
    pixels[i + 3] = x < 2 ? 20 : 255
  }
  const palette = extractPalette(pixels, width, height)
  assert.ok(palette.dominant.every(v => Number.isFinite(v) && v >= 0 && v <= 255))
  assert.ok(palette.hue >= 0 && palette.hue <= 360)
  for (const key of ['saturation', 'lightness', 'colorfulness', 'brightness']) assert.ok(palette[key] >= 0 && palette[key] <= 1)
  assert.deepEqual(sanitizePalette(palette), palette)
  assert.equal(sanitizePalette({ ...palette, dominant: [1, 2] }), null)
  const blank = new Uint8ClampedArray(4 * 4 * 4)
  assert.throws(() => extractPalette(blank, 4, 4), /visible pixels/)
})

test('theme overrides are complete light/dark pairs with readable text', () => {
  const built = buildTheme(fallbackPalette([105, 125, 138]), 30)
  assert.match(built.style.accentFillLight, /^#[0-9a-f]{6}$/i)
  assert.match(built.style.accentFillDark, /^#[0-9a-f]{6}$/i)
  assert.equal(built.style.ui.light.accentFill, built.style.accentFillLight)
  assert.equal(built.style.ui.dark.accentFill, built.style.accentFillDark)
  const required = [
    '--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2',
    '--dsw-alias-bg-layer-3', '--dsw-alias-bg-module-platform', '--dsw-specific-sidebar-fill',
    '--dsw-specific-sidebar-tint', '--dsw-specific-sidebar-wash-top', '--dsw-specific-sidebar-wash-bottom',
    '--dsw-specific-input-major', '--dsw-specific-bubble', '--dsw-alias-card-fill',
    '--dsw-alias-settings-card-fill', '--dsw-alias-label-primary', '--dsw-alias-label-secondary',
    '--dsw-alias-button-primary-fill', '--dsw-alias-button-primary-hover',
    '--dsw-alias-label-on-color', '--dsw-alias-link',
  ]
  for (const name of required) {
    assert.equal(typeof built.tokens[name]?.light, 'string', name)
    assert.equal(typeof built.tokens[name]?.dark, 'string', name)
    assert.ok(color(built.tokens[name].light), `${name} light`)
    assert.ok(color(built.tokens[name].dark), `${name} dark`)
  }
  const split = buildTheme(fallbackPalette([105, 125, 138]), { sidebarOpacity: 35, chatOpacity: 85 })
  assert.equal(token(split, '--dsw-specific-sidebar-fill', 'light')[3], 0.35)
  assert.equal(token(split, '--dsw-specific-sidebar-tint', 'dark')[3], 0.35)
  assert.equal(token(split, '--dsw-alias-bg-base', 'light')[3], 0.85)
  assert.equal(token(split, '--dsw-alias-bg-base', 'dark')[3], 0.85)
  const matched = buildTheme(fallbackPalette([105, 125, 138]), { sidebarOpacity: 72, chatOpacity: 72 })
  assert.equal(token(matched, '--dsw-specific-sidebar-fill', 'light')[3], token(matched, '--dsw-alias-bg-base', 'light')[3])
  assert.equal(token(matched, '--dsw-specific-sidebar-tint', 'dark')[3], token(matched, '--dsw-alias-bg-base', 'dark')[3])
  // The semantic label pair must survive the wash over both extremes.
  const darkInk = token(built, '--dsw-alias-label-primary', 'light')
  const darkBg = onCanvas(token(built, '--dsw-alias-bg-base', 'light'), [0, 0, 0])
  assert.ok(contrast(darkInk, darkBg) >= 4.5, 'light ink over dark photograph')
  const lightInk = token(built, '--dsw-alias-label-primary', 'dark')
  const lightBg = onCanvas(token(built, '--dsw-alias-bg-base', 'dark'), [255, 255, 255])
  assert.ok(contrast(lightInk, lightBg) >= 4.5, 'dark ink over bright photograph')
  for (const mode of ['light', 'dark']) {
    const fill = token(built, '--dsw-alias-button-primary-fill', mode)
    const onFill = token(built, '--dsw-alias-label-on-color', mode)
    assert.ok(contrast(fill, onFill) >= 4.5, `${mode} button label`)
  }
})

test('safe photo references reject lookalikes and accept only Unsplash CDN paths', () => {
  assert.deepEqual(parsePhotoReference('Gv8goiZTxK0'), { id: 'Gv8goiZTxK0', remote: null })
  assert.deepEqual(parsePhotoReference('https://unsplash.com/photos/Gv8goiZTxK0'), { id: 'Gv8goiZTxK0', remote: null })
  assert.equal(parsePhotoReference('https://images.unsplash.com.evil.example/photo-1506967534058-2dc0162a83d6'), null)
  assert.equal(parsePhotoReference('http://images.unsplash.com/photo-1506967534058-2dc0162a83d6'), null)
  assert.equal(safeRemoteImage('https://images.unsplash.com/photo-1506967534058-2dc0162a83d6'), 'https://images.unsplash.com/photo-1506967534058-2dc0162a83d6')
  assert.equal(safeRemoteImage('https://images.unsplash.com/photo-1506967534058-2dc0162a83d6/../x'), null)
})
