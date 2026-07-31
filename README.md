# Cambio — marketing site + press kit

Static site, no build step. Drop it in a repo and turn on GitHub Pages.

```
index.html          Marketing page
press.html          Review guide / press kit (noindex)
privacy.html        Privacy policy
.nojekyll           Stops GitHub from running Jekyll over the files
assets/
  css/style.css
  js/main.js        Currency flip, number rendering, scroll reveal
  fonts/            Self-hosted webfonts (Alan Sans, Public Sans, JetBrains Mono)
  icon.png          App icon (256px) — extracted from a screenshot, see below
  apple-touch-icon.png / favicon.png
  og.jpg            Social share image (1200×630)
  screenshots/      Web-sized JPGs (828px wide)
  press/            Full-resolution PNGs (1206×2622)
  video/            Web-encoded MP4s + poster frames
  cambio-press-kit.zip
preview/            Rendered screenshots of the site itself (not deployed —
                    delete this folder before pushing if you don't want it live)
```

## App Store badge

The two download buttons are wired for Apple's official badge, but the artwork
is **not in this repo** — Apple licenses it and its guidelines say to use their
file unmodified and never to create your own version. So you download it:

1. Go to **https://developer.apple.com/app-store/marketing/guidelines/** (or the
   App Store Marketing Tools at **https://toolbox.marketingtools.apple.com**,
   which can generate a badge already linked to your listing).
2. Take the **black** badge — Apple's preferred variant — in SVG.
3. Save it as `assets/app-store-badge.svg`.

Until that file exists, both buttons gracefully fall back to a plain text
"Download on the App Store" button, so nothing looks broken in the meantime.

What the guidelines actually require, in short:

- Use Apple's artwork as-is. No recolouring, rotating, tilting, or animating.
- Keep clear space around it of at least one quarter the badge height. The CSS
  sets a 12px margin against a 47px badge, which satisfies this.
- Link the badge to your App Store listing wherever it appears — replace the
  `href="#"` on both `.badge-link` elements.
- Use "Download on the App Store", not "Available on the App Store"; the latter
  is for print, where you can't link.
- Apple ships the badge in 50 localizations. English-only site, so the US badge
  is right here, but swap it if you localize.

If you change the badge height, update `.badge-link img { height: 47px }` and
the `.badge-link` margin together so the clear space stays proportional.

## Fonts

All three typefaces are self-hosted from `assets/fonts/` — no Google Fonts
request, so there's no third-party dependency, nothing to block, and the site
renders identically offline. Total weight is 176 KB, of which only the Alan Sans
variable file (38 KB) and Public Sans 400 are preloaded.

Display type is **Alan Sans** (variable, 300–900 weight), body is **Public
Sans**, and rate labels and tabular data use **JetBrains Mono**.

All three are SIL Open Font License 1.1; the license files sit next to them in
`assets/fonts/`. Keep them there — the OFL requires the license travel with the
fonts.

## Deploy

```bash
git init
git add .
git commit -m "Cambio site"
git remote add origin git@github.com:<you>/<repo>.git
git push -u origin main
```

Then **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.

For a custom domain, add a file named `CNAME` containing just the domain
(e.g. `cambioapp.com`), point an ALIAS/A record at GitHub's Pages IPs, and set
the domain under Settings → Pages.

## Before you publish — replace these

| Where | What |
|---|---|
| All three HTML files | `hello@example.com` → your support address |
| All three HTML files | `https://example.com/` → your real domain (canonical + OG tags) |
| `index.html`, `press.html` | `href="#"` on the App Store buttons → your App Store URL |
| `assets/app-store-badge.svg` | **Not included — you must download it from Apple.** See "App Store badge" below. |
| `index.html` | Uncomment `apple-itunes-app` meta and add your app ID (gives you the Smart App Banner) |
| `assets/icon.png` | **Replace with your real 1024px icon** — the current one was cropped out of a screenshot at 89px and is soft above ~40px. Re-export `icon.png` (256px), `apple-touch-icon.png` (180px), and `favicon.png` (64px) from the source artwork. |
| `assets/js/main.js` | `RATE` and `RATE_ASOF` — the sample rate shown on the page |
| `privacy.html` | Sections marked `<!-- EDIT -->`: your rate provider, RevenueCat mention, date |
| `press.html` | Confirm the pricing block matches what you actually ship |

The rate on the marketing page is a hardcoded sample and is labelled as such. If
you'd rather it be live, fetch it client-side in `main.js` and set `RATE` before
calling `setDirection()` — but a stale-looking number on a marketing page is
worse than an honestly-labelled example one.

## The one idea in the design

The page has a direction, the same way the app has a primary currency. The
**Dollars first / Pesos first** switch in the hero repaints the entire page
gradient, swaps the accent color, changes the hero screenshot, and re-renders
every number on the page — mirroring what the app itself does when you change
your primary currency. Everything else is deliberately quiet so that lands.

## Regenerating assets

Screenshots and video came from the originals via:

```bash
# web screenshot
sips -Z 828 original.png --out assets/screenshots/name.jpg   # or ImageMagick/PIL

# web video
ffmpeg -i original.mov -an -vf "scale=540:-2" -c:v libx264 -crf 30 \
  -preset slow -pix_fmt yuv420p -movflags +faststart assets/video/name.mp4
ffmpeg -ss 0.5 -i assets/video/name.mp4 -frames:v 1 assets/video/name-poster.jpg
```
