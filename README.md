# Repair vs. Replace Calculator

A free, neutral calculator that compares the cost over time of patching a roof (then replacing it later) against replacing it now. Roofing first; built so other trades can be added.

Single static page: `index.html`. No build step.

## Run locally

Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 8000

## Deploy

Hosted on Cloudflare Pages. Push to `main` and it deploys. Build command: none. Output directory: `/`.

## Third-party code (vendored in `vendor/`)

- Chart.js 4.4.1 (MIT)
- three.js r128 (MIT)

The page also loads the IBM Plex Sans font from Google Fonts and falls back to system fonts if it is unavailable.
