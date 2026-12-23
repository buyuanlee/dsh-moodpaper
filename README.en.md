# Moodpaper

A little landscape for DeepSeek Harness.

Moodpaper places a quiet Unsplash photograph behind the DSH workspace, then grows the panels, type and accents out of that photograph. It adds no sidebar — just a small home under **Settings → Moodpaper**.

![Moodpaper workspace in light mode](assets/screenshots/workspace-light.png)

## What it does

- **One frame a day.** A hand-picked collection of 28 horizontal landscape photographs rotates on a stable calendar. The same date always shows the same photograph, and Settings previews tomorrow's pick.
- **Choose your own.** Browse the still collection, or search Unsplash with your own Access Key. The daily pick and the curated collection work without a key.
- **Colours from the photograph.** The browser samples the current image locally and derives a complete light and dark palette: surfaces, text, buttons, links and semantic colours. Text contrast is constrained independently of the photograph.
- **Readable, not washed out.** Tune sidebar and conversation opacity separately alongside background blur so the image is present without getting in the way of reading. Light and dark palettes are generated separately and follow DSH's current preference.
- **Always reversible.** Turning Moodpaper off removes every token override and background layer it added, returning DSH to its native appearance. It never rewrites your theme preference.

## Install

Moodpaper has been submitted to dsh-market. Once listed, install it from **DSH → Plugins → dsh-market** by searching for **Moodpaper**, then refresh.

Before the listing is live, install it from this repository:

```sh
# Replace "default" with the profile you use.
dsh plugin --profile default add github:buyuanlee/dsh-moodpaper

# Or install the tarball published with the GitHub Release
dsh plugin --profile default add https://github.com/buyuanlee/dsh-moodpaper/releases/latest/download/dsh-moodpaper.tgz
```

Restart DSH after installing or upgrading, then open **Settings → Moodpaper**.

## Unsplash search

1. Create an app at [Unsplash Developers](https://unsplash.com/developers) and copy its **Access Key** (not the Secret Key).
2. Save the key in Moodpaper's **Find a wallpaper** tab, then search for a subject.
3. Search requests go from the DSH Host to the official `api.unsplash.com`. The key is stored in the DSH credential store as `dsh-moodpaper/unsplash`; it is never written to the page, localStorage, project files or logs.
4. Remove the key from the same panel when you no longer want it.

Without a key, the daily pick, curated collection, palette extraction and theme switching all remain available.

## Photographs and privacy

- The 28 default photographs come from Unsplash and load directly from `images.unsplash.com`. No image files are bundled, resold or redistributed by this repository.
- Custom search sends your query to Unsplash. Requests are made by the DSH Host, so the **Access Key never reaches the browser**.
- No telemetry. Preferences, the current photo reference and the derived palette are kept in DSH's own credential records; image files are not stored.
- Moodpaper is not an official Unsplash product. Photograph copyright remains with each photographer; follow the Unsplash License and each photo page.

## Compatibility

- DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0`
- Node.js `^22.19.0 || >=24.0.0`

## Screenshots

| Light workspace | Dark workspace |
| --- | --- |
| ![Light](assets/screenshots/workspace-light.png) | ![Dark](assets/screenshots/workspace-dark.png) |

| Settings · light | Settings · dark |
| --- | --- |
| ![Settings light](assets/screenshots/settings-light.png) | ![Settings dark](assets/screenshots/settings-dark.png) |

## Development

```sh
pnpm install
pnpm build
pnpm test
```

- `src/host.js`, `src/store.js` — Host routes, Unsplash proxy, credentials and preferences.
- `src/catalog.js` — static Unsplash collection and safe link validation.
- `src/theme.js` — local colour sampling, contrast and DSH token mapping.
- `src/client/` — settings panel, theme mount and bilingual copy.
- `scripts/build.mjs` — builds the browser client into a DSH-loadable module.

The built `lib/` ships with the package, so no build tooling is required at install time.

## License

[MIT](LICENSE) © 2026 buyuanlee

Unsplash photographs and the Unsplash name belong to their respective owners. Moodpaper is not affiliated with Unsplash.
