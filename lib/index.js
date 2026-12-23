// src/catalog.js
var PHOTO_PAGE = "https://unsplash.com/photos/";
var CDN = "https://images.unsplash.com/";
var PARAMS = "auto=format&fit=crop&w=2560&q=88";
var THUMB_PARAMS = "auto=format&fit=crop&w=640&q=76&fm=jpg";
var CURATED = [
  { "id": "Gv8goiZTxK0", "slug": "photo-1506967534058-2dc0162a83d6", "zh": "\u6F6E\u6C50\u5FAE\u5149", "en": "Tidal Glow", "mood": { "zh": "\u5B89\u9759 \xB7 \u94F6\u7070", "en": "Quiet \xB7 silver" }, "tone": [51, 51, 51], "pageUrl": "https://unsplash.com/photos/Gv8goiZTxK0", "credit": { "name": "Ryan Parker", "url": "https://unsplash.com/@dryanparker" }, "width": 3e3, "height": 2e3 },
  { "id": "KNUp-YBwBSE", "slug": "photo-1459695452562-46cc57bef5f6", "zh": "\u96EA\u6E56\u6E05\u6668", "en": "Snowmelt", "mood": { "zh": "\u6E05\u51BD \xB7 \u96FE\u84DD", "en": "Crisp \xB7 mist blue" }, "tone": [147, 160, 174], "pageUrl": "https://unsplash.com/photos/KNUp-YBwBSE", "credit": { "name": "Dominik Dombrowski", "url": "https://unsplash.com/@k1n1m0de" }, "width": 5472, "height": 3648 },
  { "id": "PP8Escz15d8", "slug": "photo-1488197047962-b48492212cda", "zh": "\u98CE\u7684\u8F6E\u5ED3", "en": "Dune Lines", "mood": { "zh": "\u8212\u7F13 \xB7 \u6696\u6C99", "en": "Gentle \xB7 warm sand" }, "tone": [180, 156, 135], "pageUrl": "https://unsplash.com/photos/PP8Escz15d8", "credit": { "name": "Keith Hardy", "url": "https://unsplash.com/@keithhardy2001" }, "width": 3872, "height": 2592 },
  { "id": "r3PcIxgKX4Q", "slug": "photo-1535864579419-22429cc14370", "zh": "\u6C99\u4E18\u7559\u767D", "en": "Blue Interval", "mood": { "zh": "\u8F7B\u76C8 \xB7 \u6C99\u91D1", "en": "Light \xB7 sand gold" }, "tone": [94, 118, 128], "pageUrl": "https://unsplash.com/photos/r3PcIxgKX4Q", "credit": { "name": "Wolfgang Hasselmann", "url": "https://unsplash.com/@wolfgang_hasselmann" }, "width": 6e3, "height": 4e3 },
  { "id": "9BJRGlqoIUk", "slug": "photo-1499346030926-9a72daac6c63", "zh": "\u4E91\u6D77\u4E4B\u4E0A", "en": "Above the Clouds", "mood": { "zh": "\u660E\u4EAE \xB7 \u5929\u84DD", "en": "Bright \xB7 sky blue" }, "tone": [186, 195, 203], "pageUrl": "https://unsplash.com/photos/9BJRGlqoIUk", "credit": { "name": "Pero Kalimero", "url": "https://unsplash.com/@pericakalimerica" }, "width": 3504, "height": 2336 },
  { "id": "ZPRgmVqgPj0", "slug": "photo-1606158207522-d9eb6de3ee87", "zh": "\u4E91\u5377\u96E8\u6765", "en": "Cloud Study", "mood": { "zh": "\u6C89\u9759 \xB7 \u975B\u9752", "en": "Brooding \xB7 indigo" }, "tone": [40, 58, 67], "pageUrl": "https://unsplash.com/photos/ZPRgmVqgPj0", "credit": { "name": "Tolga Ahmetler", "url": "https://unsplash.com/@t_ahmetler" }, "width": 4752, "height": 3168 },
  { "id": "1ityuURfcQQ", "slug": "photo-1756155017513-6fceb5ace3ba", "zh": "\u96FE\u5165\u677E\u6797", "en": "Into the Pines", "mood": { "zh": "\u9759\u8C27 \xB7 \u82D4\u7EFF", "en": "Still \xB7 moss" }, "tone": [97, 103, 104], "pageUrl": "https://unsplash.com/photos/1ityuURfcQQ", "credit": { "name": "Luca Bravo", "url": "https://unsplash.com/@lucabravo" }, "width": 9520, "height": 5949 },
  { "id": "7UFobq3xRVE", "slug": "photo-1795622070320-8cbf737ca8e8", "zh": "\u8FDC\u5C71\u6765\u4FE1", "en": "Distant Valley", "mood": { "zh": "\u5F00\u9614 \xB7 \u9752\u7EFF", "en": "Open \xB7 verdant" }, "tone": [164, 166, 160], "pageUrl": "https://unsplash.com/photos/7UFobq3xRVE", "credit": { "name": "Yash Rawat", "url": "https://unsplash.com/@yashrawat" }, "width": 6192, "height": 4128 },
  { "id": "uMYKwrupHWU", "slug": "photo-1743642509277-5c58a5b5d69e", "zh": "\u4E00\u5F2F\u65B0\u6708", "en": "Crescent Moon", "mood": { "zh": "\u6E29\u67D4 \xB7 \u66AE\u7D2B", "en": "Gentle \xB7 twilight violet" }, "tone": [66, 66, 74], "pageUrl": "https://unsplash.com/photos/uMYKwrupHWU", "credit": { "name": "Alef Morais", "url": "https://unsplash.com/@alef_visuals" }, "width": 5935, "height": 3903 },
  { "id": "dGyshquBzOc", "slug": "photo-1557316655-8715fdecd2d1", "zh": "\u6E56\u5FC3\u5012\u5F71", "en": "Still Reflections", "mood": { "zh": "\u6E05\u5E7D \xB7 \u677E\u9752", "en": "Serene \xB7 pine" }, "tone": [155, 153, 156], "pageUrl": "https://unsplash.com/photos/dGyshquBzOc", "credit": { "name": "Neil Thomas", "url": "https://unsplash.com/@neilthomas" }, "width": 5472, "height": 3648 },
  { "id": "RsRTIofe0HE", "slug": "photo-1554147090-e1221a04a025", "zh": "\u767D\u6C99\u6708\u5347", "en": "Moonrise over White Sands", "mood": { "zh": "\u8F7B\u67D4 \xB7 \u6D45\u7C89", "en": "Soft \xB7 blush" }, "tone": [174, 167, 165], "pageUrl": "https://unsplash.com/photos/RsRTIofe0HE", "credit": { "name": "John Fowler", "url": "https://unsplash.com/@wildhoney" }, "width": 7179, "height": 4912 },
  { "id": "HTu3odqCjYE", "slug": "photo-1761847318700-15411e0599bf", "zh": "\u5C71\u810A\u5165\u591C", "en": "Ridge at Dusk", "mood": { "zh": "\u6C89\u9759 \xB7 \u58A8\u84DD", "en": "Quiet \xB7 midnight blue" }, "tone": [45, 61, 77], "pageUrl": "https://unsplash.com/photos/HTu3odqCjYE", "credit": { "name": "Nikita Pishchugin", "url": "https://unsplash.com/@nikita_pishchugin" }, "width": 5838, "height": 3649 },
  { "id": "BRmQlJK-h3s", "slug": "photo-1544954714-e694a0c63f98", "zh": "\u6F6E\u58F0\u6E10\u8FD1", "en": "Incoming Tide", "mood": { "zh": "\u6E05\u723D \xB7 \u6D77\u7070", "en": "Fresh \xB7 sea grey" }, "tone": [164, 170, 174], "pageUrl": "https://unsplash.com/photos/BRmQlJK-h3s", "credit": { "name": "Ricardo Resende", "url": "https://unsplash.com/@rresenden" }, "width": 5206, "height": 3471 },
  { "id": "4L-AyDJM-yM", "slug": "photo-1518972734183-c5b490a7c637", "zh": "\u96EA\u539F\u72EC\u677E", "en": "Lone Pine", "mood": { "zh": "\u5BC2\u9759 \xB7 \u971C\u767D", "en": "Silent \xB7 frost" }, "tone": [221, 221, 221], "pageUrl": "https://unsplash.com/photos/4L-AyDJM-yM", "credit": { "name": "Cristina Gottardi", "url": "https://unsplash.com/@cristina_gottardi" }, "width": 4506, "height": 3004 },
  { "id": "Nk9AlZ5WPu8", "slug": "photo-1772089003225-6eccf98ddbf9", "zh": "\u6668\u96FE\u6F2B\u5C71", "en": "Dawn in the Mist", "mood": { "zh": "\u6726\u80E7 \xB7 \u70DF\u84DD", "en": "Dreamy \xB7 smoky blue" }, "tone": [146, 157, 167], "pageUrl": "https://unsplash.com/photos/Nk9AlZ5WPu8", "credit": { "name": "ki Zhang", "url": "https://unsplash.com/@2879686ki" }, "width": 5852, "height": 3902 },
  { "id": "eHkhOBfXoBc", "slug": "photo-1655815226187-113f3b3d7510", "zh": "\u58A8\u8272\u6C99\u4E18", "en": "Dunes in Ink", "mood": { "zh": "\u6DF1\u6C89 \xB7 \u70AD\u9ED1", "en": "Deep \xB7 charcoal" }, "tone": [53, 53, 53], "pageUrl": "https://unsplash.com/photos/eHkhOBfXoBc", "credit": { "name": "Baher Khairy", "url": "https://unsplash.com/@baherr366" }, "width": 5120, "height": 2880 },
  { "id": "n7a2OJDSZns", "slug": "photo-1474540412665-1cdae210ae6b", "zh": "\u6D77\u5929\u5982\u955C", "en": "A Sea of Glass", "mood": { "zh": "\u6E29\u67D4 \xB7 \u971E\u7C89", "en": "Gentle \xB7 rose" }, "tone": [172, 172, 181], "pageUrl": "https://unsplash.com/photos/n7a2OJDSZns", "credit": { "name": "Harli  Marten", "url": "https://unsplash.com/@harlimarten" }, "width": 5e3, "height": 3285 },
  { "id": "2Hzmz15wGik", "slug": "photo-1511884642898-4c92249e20b6", "zh": "\u6797\u95F4\u6EAA\u8C37", "en": "Forest Stream", "mood": { "zh": "\u6E05\u5E7D \xB7 \u58A8\u7EFF", "en": "Serene \xB7 fir green" }, "tone": [89, 99, 90], "pageUrl": "https://unsplash.com/photos/2Hzmz15wGik", "credit": { "name": "pine  watt", "url": "https://unsplash.com/@pinewatt" }, "width": 5184, "height": 3456 },
  { "id": "CqCvgf-_dFE", "slug": "photo-1778084708647-9ee26217bb9e", "zh": "\u6668\u5149\u6620\u96EA", "en": "Alpenglow", "mood": { "zh": "\u660E\u51C0 \xB7 \u85D5\u7C89", "en": "Clear \xB7 pale rose" }, "tone": [132, 147, 181], "pageUrl": "https://unsplash.com/photos/CqCvgf-_dFE", "credit": { "name": "Marek Piwnicki", "url": "https://unsplash.com/@marekpiwnicki" }, "width": 4896, "height": 2754 },
  { "id": "Mx6xCMjYb9k", "slug": "photo-1593487064558-348cd1a44362", "zh": "\u591C\u6F6E", "en": "Night Tide", "mood": { "zh": "\u6DF1\u9083 \xB7 \u85CF\u84DD", "en": "Deep \xB7 navy" }, "tone": [61, 69, 78], "pageUrl": "https://unsplash.com/photos/Mx6xCMjYb9k", "credit": { "name": "Matheus Farias", "url": "https://unsplash.com/@karmatheux" }, "width": 5107, "height": 3405 },
  { "id": "qm0lh0aPT-A", "slug": "photo-1759322605520-05b9240103ad", "zh": "\u98CE\u8FC7\u8349\u5761", "en": "Rolling Hills", "mood": { "zh": "\u8F7B\u5FEB \xB7 \u8349\u7EFF", "en": "Airy \xB7 meadow green" }, "tone": [117, 125, 103], "pageUrl": "https://unsplash.com/photos/qm0lh0aPT-A", "credit": { "name": "Manu Alesanco", "url": "https://unsplash.com/@manualeso" }, "width": 6e3, "height": 4e3 },
  { "id": "IVUzTbbuenU", "slug": "photo-1727806935726-e380d295c559", "zh": "\u5C71\u8272\u7A7A\u6FDB", "en": "Hazy Ridges", "mood": { "zh": "\u6726\u80E7 \xB7 \u9752\u7070", "en": "Dreamy \xB7 sage" }, "tone": [117, 143, 142], "pageUrl": "https://unsplash.com/photos/IVUzTbbuenU", "credit": { "name": "Sies Kranen", "url": "https://unsplash.com/@sinusfiction" }, "width": 8567, "height": 4819 },
  { "id": "ldRlgqGVZEc", "slug": "photo-1521176563410-841cf0009251", "zh": "\u84DD\u8C03\u6E56\u5CB8", "en": "Winter Shore", "mood": { "zh": "\u6E05\u51B7 \xB7 \u51B0\u84DD", "en": "Cool \xB7 ice blue" }, "tone": [100, 126, 171], "pageUrl": "https://unsplash.com/photos/ldRlgqGVZEc", "credit": { "name": "Ales Krivec", "url": "https://unsplash.com/@aleskrivec" }, "width": 6e3, "height": 3774 },
  { "id": "azbFk_fV9_U", "slug": "photo-1705435896415-933b94be4ea5", "zh": "\u4E18\u4E0A\u5B64\u6811", "en": "Tree on the Hill", "mood": { "zh": "\u5BC2\u9759 \xB7 \u77F3\u58A8", "en": "Still \xB7 graphite" }, "tone": [66, 66, 66], "pageUrl": "https://unsplash.com/photos/azbFk_fV9_U", "credit": { "name": "Mojtaba Mohammadi", "url": "https://unsplash.com/@mojitaba" }, "width": 5858, "height": 3796 },
  { "id": "8go0bPIdowg", "slug": "photo-1722477936172-24a6d2b1b5e8", "zh": "\u4E91\u95F4\u8FDC\u822A", "en": "Cloud Passage", "mood": { "zh": "\u660E\u6717 \xB7 \u6674\u84DD", "en": "Bright \xB7 azure" }, "tone": [95, 130, 159], "pageUrl": "https://unsplash.com/photos/8go0bPIdowg", "credit": { "name": "Edwin Petrus", "url": "https://unsplash.com/@ep_petrus" }, "width": 8136, "height": 4273 },
  { "id": "Ln9wvXBDqr0", "slug": "photo-1632307941173-5d541ea1d940", "zh": "\u96FE\u4E2D\u6811\u5F71", "en": "Forest Silhouettes", "mood": { "zh": "\u9759\u8C27 \xB7 \u94C5\u7070", "en": "Quiet \xB7 slate" }, "tone": [118, 124, 129], "pageUrl": "https://unsplash.com/photos/Ln9wvXBDqr0", "credit": { "name": "Markos Mant", "url": "https://unsplash.com/@markos_mant" }, "width": 3044, "height": 1971 },
  { "id": "YxdozKqAPjc", "slug": "photo-1488503674815-d6c13687ff65", "zh": "\u6C34\u8272\u6E10\u6DF1", "en": "Into the Blue", "mood": { "zh": "\u6E05\u6F88 \xB7 \u6E56\u84DD", "en": "Clear \xB7 lake blue" }, "tone": [115, 151, 169], "pageUrl": "https://unsplash.com/photos/YxdozKqAPjc", "credit": { "name": "MontyLov", "url": "https://unsplash.com/@montylov" }, "width": 5081, "height": 3387 },
  { "id": "9CfajiGQL0o", "slug": "photo-1552394459-917cbbffbc84", "zh": "\u5C42\u5CE6\u66AE\u8272", "en": "Twilight Ranges", "mood": { "zh": "\u6C89\u9759 \xB7 \u9EDB\u84DD", "en": "Calm \xB7 ink blue" }, "tone": [101, 108, 122], "pageUrl": "https://unsplash.com/photos/9CfajiGQL0o", "credit": { "name": "Fabrizio Conti", "url": "https://unsplash.com/@conti_photos" }, "width": 3901, "height": 2601 }
];
var DAY = 864e5;
var ROTATION = CURATED.map((p) => p.id);
function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY);
}
function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function dailyEntry(date) {
  const n = dayNumber(date);
  return CURATED.find((p) => p.id === ROTATION[(n % ROTATION.length + ROTATION.length) % ROTATION.length]);
}
function nextDaily(date, offset = 1) {
  return dailyEntry(new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset));
}
function safeRemoteImage(input) {
  if (typeof input !== "string" || input.length > 2048) return null;
  let u;
  try {
    u = new URL(input);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.hostname !== "images.unsplash.com" || u.port !== "" || u.username || u.password) return null;
  if (!/^\/photo-[a-zA-Z0-9_-]{10,150}$/.test(u.pathname)) return null;
  const base = new URL(u.origin + u.pathname);
  for (const field of ["ixid", "ixlib"]) {
    const value = u.searchParams.get(field);
    if (value === null) continue;
    if (!/^[a-zA-Z0-9_+./=-]{1,1024}$/.test(value)) return null;
    base.searchParams.set(field, value);
  }
  return base.href;
}
function attribution(input, author = false) {
  if (typeof input !== "string" || input.length > 1024) return null;
  let u;
  try {
    u = new URL(input);
  } catch {
    return null;
  }
  if (u.origin !== "https://unsplash.com" || u.username || u.password) return null;
  if (!(author ? /^\/@[\w.-]+$/ : /^\/photos\/[\w%-]+$/).test(u.pathname)) return null;
  return `${u.origin}${u.pathname}?utm_source=moodpaper&utm_medium=referral`;
}
function presentPhoto(entry, source = entry.source ?? "curated") {
  const remote = entry.remote ?? CDN + entry.slug;
  const base = remote + (remote.includes("?") ? "&" : "?");
  const pageUrl = attribution(entry.pageUrl) || attribution(PHOTO_PAGE + entry.id);
  return {
    id: entry.id,
    slug: new URL(remote).pathname.slice(1),
    remote,
    pageUrl,
    title: { zh: entry.title?.zh ?? entry.zh, en: entry.title?.en ?? entry.en },
    mood: { zh: entry.mood?.zh ?? "", en: entry.mood?.en ?? "" },
    url: base + PARAMS,
    thumb: base + THUMB_PARAMS,
    credit: { name: entry.credit?.name ?? "Unsplash", url: attribution(entry.credit?.url, true) || pageUrl },
    tone: [...entry.tone],
    source,
    daily: source === "daily"
  };
}
var validId = (id) => typeof id === "string" && /^[\w-]{6,128}$/.test(id);
function cleanPhoto(v) {
  if (!validId(v?.id) || !["daily", "curated", "search"].includes(v.source)) return null;
  const remote = safeRemoteImage(v.remote);
  if (!remote || remote !== v.remote || !attribution(v.pageUrl)) return null;
  if (![v.title?.zh, v.title?.en, v.credit?.name, v.mood?.zh, v.mood?.en].every((s) => typeof s === "string" && s.length <= 180)) return null;
  if (!Array.isArray(v.tone) || v.tone.length !== 3 || !v.tone.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) return null;
  const entry = v.source === "search" ? v : CURATED.find((p) => p.id === v.id);
  if (!entry) return null;
  const photo = presentPhoto(entry, v.source);
  return ["remote", "url", "thumb", "pageUrl"].every((k) => photo[k] === v[k]) && photo.credit.url === v.credit.url ? photo : null;
}
function normalizeSearchPhoto(p) {
  if (!p || typeof p !== "object") return null;
  const remote = safeRemoteImage(p.urls?.raw ?? p.urls?.full ?? "");
  const id = p.id;
  if (!remote || !validId(id)) return null;
  const name2 = typeof p.user?.name === "string" && p.user.name.trim() ? p.user.name.trim().slice(0, 100) : "Unsplash";
  const username = typeof p.user?.username === "string" && /^[a-zA-Z0-9_-]{1,60}$/.test(p.user.username) ? p.user.username : null;
  const title = [p.alt_description, p.description].find((s) => typeof s === "string" && s.trim())?.trim().slice(0, 160);
  const pageUrl = attribution(p.links?.html) || attribution(PHOTO_PAGE + id);
  return {
    id,
    remote,
    title: { zh: title || "Unsplash \u6444\u5F71", en: title || "Unsplash photograph" },
    mood: { zh: typeof p.color === "string" && /^#[0-9a-fA-F]{6}$/.test(p.color) ? p.color : "", en: "" },
    credit: { name: name2, url: attribution(p.user?.links?.html, true) || username && attribution("https://unsplash.com/@" + username, true) || pageUrl },
    tone: typeof p.color === "string" && /^#[0-9a-fA-F]{6}$/.test(p.color) ? [0, 2, 4].map((i) => parseInt(p.color.slice(i + 1, i + 3), 16)) : [110, 125, 140],
    pageUrl,
    source: "search"
  };
}

// src/theme.js
var clamp = (v, a, b) => Math.min(b, Math.max(a, v));
var byte = (v) => Math.round(clamp(v, 0, 255));
function sanitizePalette(value) {
  if (!value || typeof value !== "object") return null;
  const valid = (v) => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= 255);
  if (!valid(value.dominant) || !valid(value.mean)) return null;
  if (![value.hue, value.saturation, value.lightness, value.colorfulness, value.brightness].every((x) => typeof x === "number" && Number.isFinite(x))) return null;
  return sanitized(value);
}
function sanitized(value) {
  return {
    dominant: value.dominant.map(byte),
    mean: value.mean.map(byte),
    hue: clamp(value.hue, 0, 360),
    saturation: clamp(value.saturation, 0, 1),
    lightness: clamp(value.lightness, 0, 1),
    colorfulness: clamp(value.colorfulness, 0, 1),
    brightness: clamp(value.brightness, 0, 1)
  };
}

// src/store.js
var PROFILE_KEY = "dsh-moodpaper/preferences";
var ACCESS_KEY = "dsh-moodpaper/unsplash";
var DEFAULT = Object.freeze({ enabled: true, source: "daily", pin: null, veil: 30, sidebarOpacity: 72, chatOpacity: 72, blur: 0, revision: 0 });
var range = (n, max, min = 0) => Number.isFinite(n) && n >= min && n <= max;
var fields = {
  enabled: (x) => typeof x === "boolean",
  source: (x) => x === "daily" || x === "pin",
  veil: (x) => range(x, 70),
  sidebarOpacity: (x) => range(x, 100, 15),
  chatOpacity: (x) => range(x, 100, 15),
  blur: (x) => range(x, 16)
};
var fail = (code) => {
  throw Object.assign(new Error(code), { code });
};
function cleanPin(raw) {
  const photo = cleanPhoto(raw?.photo);
  const palette = sanitizePalette(raw?.palette);
  if (!photo || !palette || !range(raw.palette.hue, 360) || !["saturation", "lightness", "brightness", "colorfulness"].every((k) => range(raw.palette[k], 1))) return null;
  return { photo, palette };
}
function cleanPrefs(raw) {
  const prefs = { ...DEFAULT, pin: cleanPin(raw?.pin) };
  for (const [k, validate] of Object.entries(fields)) if (validate(raw?.[k])) prefs[k] = raw[k];
  if (raw && raw.sidebarOpacity === void 0 && fields.veil(raw.veil)) prefs.sidebarOpacity = Math.round(62 + raw.veil / 70 * 24);
  if (raw && raw.chatOpacity === void 0 && fields.veil(raw.veil)) prefs.chatOpacity = Math.round(62 + raw.veil / 70 * 24);
  if (!prefs.pin) prefs.source = "daily";
  if (Number.isSafeInteger(raw?.revision) && raw.revision >= 0) prefs.revision = raw.revision;
  return prefs;
}
var preferences = (record) => cleanPrefs(record?.kind === "grant" ? record.payload : null);
var validKey = (value) => typeof value === "string" && /^[\x21-\x7e]{1,200}$/.test(value);
function createStore(ctx) {
  const service = () => ctx.get("credentials");
  const required = () => service() ?? fail("NO_STORE");
  const record = async () => preferences(await service()?.readRecord(PROFILE_KEY));
  const put = async (patch, pin) => {
    if (!patch || typeof patch !== "object" || Array.isArray(patch) || Object.entries(patch).some(([k, v]) => !Object.hasOwn(fields, k) || !fields[k](v))) fail("BAD_INPUT");
    const cleaned = pin == null ? pin : cleanPin(pin) ?? fail("BAD_INPUT");
    const saved = await required().modifyRecord(PROFILE_KEY, async (current) => {
      const old = preferences(current);
      const payload = { ...old, ...patch, revision: old.revision + 1 };
      if (cleaned !== void 0) payload.pin = cleaned;
      if (cleaned === null && patch.source === void 0) payload.source = "daily";
      if (payload.source === "pin" && !payload.pin) fail("BAD_INPUT");
      if (!Number.isSafeInteger(payload.revision)) fail("BAD_INPUT");
      return { kind: "grant", payload };
    });
    if (saved?.kind !== "grant") fail("NO_STORE");
    return preferences(saved);
  };
  const keyInfo = async () => {
    const info = await service()?.describeRecord(ACCESS_KEY);
    return { configured: info?.configured === true && info.kind === "api-key", writable: info?.writable === true, store: !!info };
  };
  const keyWrite = async (raw) => {
    const key = typeof raw === "string" && raw.trim();
    if (!validKey(key)) fail("INVALID_KEY");
    await required().modifyRecord(ACCESS_KEY, async () => ({ kind: "api-key", key }));
  };
  const keyForRequest = async () => {
    const hit = await required().readRecord(ACCESS_KEY);
    return hit?.kind === "api-key" && validKey(hit.key) ? hit.key : null;
  };
  const keyRemove = async () => required().deleteRecord(ACCESS_KEY);
  return { record, put, keyInfo, keyWrite, keyForRequest, keyRemove };
}

// src/host.js
var BASE = "/moodpaper";
var API = "https://api.unsplash.com";
var PAGE_SIZE = 18;
var HOUR = 36e5;
var LIMIT = 32768;
var errors = {
  METHOD: [405, "\u8BF7\u6C42\u65B9\u6CD5\u4E0D\u53D7\u652F\u6301"],
  ORIGIN: [403, "\u4EC5\u63A5\u53D7\u6765\u81EA DSH \u7684\u540C\u6E90\u8BF7\u6C42"],
  NOT_FOUND: [404, "\u672A\u627E\u5230\u8BF7\u6C42\u7684\u63A5\u53E3"],
  TYPE: [415, "\u4EC5\u63A5\u53D7 JSON \u8BF7\u6C42"],
  BAD_JSON: [400, "\u8BF7\u6C42\u683C\u5F0F\u6709\u8BEF"],
  LARGE: [413, "\u6570\u636E\u8D85\u51FA\u5927\u5C0F\u9650\u5236"],
  BAD_INPUT: [400, "\u65E0\u6548\u7684\u504F\u597D\u6216\u56FE\u7247\u6570\u636E"],
  BAD_ID: [400, "\u672A\u627E\u5230\u672C\u6B21\u9009\u62E9\u7684\u641C\u7D22\u7ED3\u679C"],
  BAD_SORT: [400, "\u65E0\u6548\u7684\u6392\u5E8F\u65B9\u5F0F"],
  BAD_PAGE: [400, "\u9875\u7801\u8D85\u51FA\u8303\u56F4"],
  BAD_QUERY: [400, "\u8BF7\u8F93\u5165 1\u2013120 \u4E2A\u5B57\u7B26\u7684\u5173\u952E\u8BCD"],
  NO_STORE: [503, "DSH \u51ED\u636E\u5E93\u5C1A\u672A\u5C31\u7EEA"],
  INVALID_KEY: [400, "\u8BF7\u8F93\u5165\u6709\u6548\u7684 Unsplash Access Key"],
  NO_KEY: [401, "\u8BF7\u5148\u4FDD\u5B58 Unsplash Access Key"],
  KEY_REJECTED: [401, "Unsplash \u4E0D\u63A5\u53D7\u8FD9\u679A Access Key\uFF0C\u8BF7\u68C0\u67E5\u5BC6\u94A5"],
  RATE_LIMIT: [429, "Unsplash \u8BF7\u6C42\u53D7\u9650\u6216\u989D\u5EA6\u5DF2\u7528\u5C3D\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"],
  SEARCH_LIMIT: [429, "\u5DF2\u8FBE\u5230\u672C\u673A\u6BCF\u5C0F\u65F6\u641C\u7D22\u4FDD\u62A4\u4E0A\u9650\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"],
  UPSTREAM: [502, "Unsplash \u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"],
  NETWORK: [502, "\u65E0\u6CD5\u8FDE\u63A5 Unsplash\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC"],
  TIMEOUT: [504, "\u8BF7\u6C42\u8D85\u65F6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"],
  ERROR: [500, "\u8BF7\u6C42\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"]
};
function fail2(code) {
  throw Object.assign(new Error(errors[code][1]), { code, status: errors[code][0] });
}
function json(res, status, data) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" });
  res.end(JSON.stringify(data));
}
function permittedOrigin(req, peer) {
  const { origin, host, "sec-fetch-site": site } = req.headers;
  if (!host || site && site !== "same-origin") return false;
  if (origin === void 0) return req.method === "GET" || site === "same-origin" || peer != null;
  return origin === `${req.socket?.encrypted ? "https" : "http"}://${host}`;
}
async function readJson(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) fail2("TYPE");
  if (Number(req.headers["content-length"]) > LIMIT) fail2("LARGE");
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > LIMIT) fail2("LARGE");
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    fail2("BAD_JSON");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) fail2("BAD_JSON");
  return body;
}
function validLocation(value, id) {
  const prefix = `${API}/photos/${id}/download?`;
  return typeof value === "string" && value.startsWith(prefix) && value.length > prefix.length && value.length <= 2048 && !/[\s#\\]/.test(value) && !new URL(value).searchParams.has("client_id");
}
function createHost(ctx, options = {}) {
  const store = createStore(ctx);
  const fetcher = options.fetch || globalThis.fetch;
  const clock = options.clock || (() => /* @__PURE__ */ new Date());
  const targets = /* @__PURE__ */ new Map();
  let windowStart = Date.now(), searches = 0, generation = 0;
  const describe = async () => {
    const date = clock();
    return {
      preferences: await store.record(),
      key: await store.keyInfo(),
      date: dateKey(date),
      today: presentPhoto(dailyEntry(date), "daily"),
      next: presentPhoto(nextDaily(date), "daily"),
      curated: CURATED.map((p) => presentPhoto(p))
    };
  };
  const changeKey = async (body) => {
    if (Object.keys(body).length !== 1) fail2("INVALID_KEY");
    if (body.remove === true) await store.keyRemove();
    else await store.keyWrite(body.key);
    generation++;
    targets.clear();
    return store.keyInfo();
  };
  const request = async (url, download = false) => {
    const key = await store.keyForRequest();
    if (!key) fail2("NO_KEY");
    if (!download) {
      const now = Date.now();
      if (now - windowStart >= HOUR) {
        windowStart = now;
        searches = 0;
      }
      if (searches >= 50) fail2("SEARCH_LIMIT");
      searches++;
    }
    let response;
    try {
      response = await fetcher(url, {
        method: "GET",
        redirect: download ? "manual" : "error",
        signal: AbortSignal.timeout(12e3),
        headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" }
      });
    } catch (err) {
      fail2(err?.name === "TimeoutError" || err?.name === "AbortError" ? "TIMEOUT" : "NETWORK");
    }
    if (!response.ok || download) {
      await response.body?.cancel?.();
      if (response.status === 401) fail2("KEY_REJECTED");
      if (response.status === 403 || response.status === 429) fail2("RATE_LIMIT");
      if (!response.ok && !(download && response.status >= 300 && response.status < 400)) fail2("UPSTREAM");
      return;
    }
    let data;
    try {
      const text = await response.text();
      if (text.length > 12e5 || text.includes(key)) fail2("UPSTREAM");
      data = JSON.parse(text);
    } catch {
      fail2("UPSTREAM");
    }
    if (!Array.isArray(data?.results)) fail2("UPSTREAM");
    return data;
  };
  const search = async ({ query, sort = "latest", page = 1 } = {}) => {
    const q = typeof query === "string" && query.trim();
    if (!q || q.length > 120 || /[\p{Cc}\p{Cf}]/u.test(q)) fail2("BAD_QUERY");
    if (!["latest", "relevant"].includes(sort)) fail2("BAD_SORT");
    if (!Number.isInteger(page) || page < 1 || page > 20) fail2("BAD_PAGE");
    const params = new URLSearchParams({ query: q, orientation: "landscape", content_filter: "high", per_page: String(PAGE_SIZE), page: String(page), order_by: sort });
    const version = generation;
    const data = await request(`${API}/search/photos?${params}`);
    if (version !== generation) fail2("NO_KEY");
    const results = [];
    for (const item of data.results.slice(0, PAGE_SIZE)) {
      if (!(item?.width >= 1600 && item.height >= 900 && item.width > item.height)) continue;
      const entry = normalizeSearchPhoto(item);
      if (!entry) continue;
      const photo = presentPhoto(entry, "search");
      results.push(photo);
      const location = item.links?.download_location;
      targets.delete(photo.id);
      if (!validLocation(location, photo.id)) continue;
      targets.set(photo.id, { location, remote: photo.remote, expires: Date.now() + HOUR });
      if (targets.size > PAGE_SIZE * 20) targets.delete(targets.keys().next().value);
    }
    const total = Number.isSafeInteger(data.total) && data.total >= 0 ? data.total : 0;
    const pages = Number.isSafeInteger(data.total_pages) ? data.total_pages : Math.ceil(total / PAGE_SIZE);
    return { results, page, total, hasMore: page < Math.min(20, pages) };
  };
  const register = async (id) => {
    if (typeof id !== "string" || !targets.has(id)) fail2("BAD_ID");
    const prefs = await store.record();
    const photo = prefs.pin?.photo;
    const target = targets.get(id);
    if (!target || target.expires <= Date.now() || prefs.source !== "pin" || photo?.source !== "search" || photo.id !== id || photo.remote !== target.remote) fail2("BAD_ID");
    targets.delete(id);
    await request(target.location, true);
    return true;
  };
  return { store, describe, changeKey, register, search, cleanPin };
}
var name = "moodpaper";
var inject = ["webServer"];
function apply(ctx) {
  ctx.effect(() => {
    const host = createHost(ctx);
    return ctx.webServer.register({
      kind: "prefix",
      path: BASE,
      auth: "required",
      async handler(req, res, peer) {
        try {
          if (!permittedOrigin(req, peer)) fail2("ORIGIN");
          const path = req.url?.split("?")[0];
          if (path === `${BASE}/api/state`) {
            if (req.method !== "GET") fail2("METHOD");
            return json(res, 200, { ok: true, ...await host.describe() });
          }
          if (req.method !== "POST") fail2("METHOD");
          const body = await readJson(req);
          switch (path) {
            case `${BASE}/api/prefs`:
              if (Object.keys(body).some((k) => k !== "patch" && k !== "pin")) fail2("BAD_INPUT");
              return json(res, 200, { ok: true, preferences: await host.store.put(body.patch, body.pin) });
            case `${BASE}/api/key`:
              return json(res, 200, { ok: true, key: await host.changeKey(body) });
            case `${BASE}/api/search`:
              return json(res, 200, { ok: true, ...await host.search(body) });
            case `${BASE}/api/download`:
              if (Object.keys(body).length !== 1) fail2("BAD_ID");
              await host.register(body.id);
              return json(res, 200, { ok: true });
            default:
              fail2("NOT_FOUND");
          }
        } catch (err) {
          const code = typeof err?.code === "string" && Object.hasOwn(errors, err.code) ? err.code : "ERROR";
          const [status, message] = errors[code];
          return json(res, status, { ok: false, code, message });
        }
      }
    });
  }, "moodpaper: HTTP routes");
}
export {
  apply,
  createHost,
  inject,
  name
};
