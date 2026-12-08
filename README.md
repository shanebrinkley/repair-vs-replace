# Repair vs. Replace Calculator

A free, neutral calculator that compares the cost over time of patching a roof (then replacing it later) against replacing it now. Roofing first; built so other trades can be added.

Static page: `index.html` (drawing and UI), `model.js` (the cost model: pure functions, no DOM, with a built-in check that the default answer is $16,903) and `trades/roofing.js` (labels, slider ranges, presets and wording for roofing). To add a trade, copy `trades/roofing.js` to `trades/<name>.js`, add a script tag, and open the page with `?trade=<name>`. No build step.

## Run locally

Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 8000

## Deploy

Hosted on Cloudflare Pages. Push to `main` and it deploys. Build command: none. Output directory: `/`.

## Third-party code (vendored in `vendor/`)

- Chart.js 4.4.1 (MIT)
- three.js r128 (MIT)
- qrcode-generator 1.4.4 by Kazuhiko Arase (MIT), for the "Scan to keep these numbers" code

The page also loads the IBM Plex Sans font from Google Fonts and falls back to system fonts if it is unavailable.
