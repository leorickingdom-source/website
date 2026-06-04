# Hide and Seeds — Website

Static marketing site for Hide and Seeds (CG studio). Single-page homepage built
with plain HTML/CSS/JS — **no build step**.

## Structure

- `index.html` — the homepage (all markup, styles, and scripts inline)
- `assets/` — logo images + demo-reel video used by the page
- `tweaks-panel.jsx`, `tweaks-app.jsx` — in-browser design-tweaks overlay (loaded
  via Babel standalone; only appears inside the editor host, hidden in production)

## Deploy (Vercel)

Deploys to Vercel with **no build step** — Vercel serves the static files directly.

1. Push this repo to GitHub.
2. Vercel dashboard → **Add New → Project → Import** this repo.
3. Framework Preset: **Other**. Leave *Build Command* empty and *Output Directory*
   at its default (the repo root).
4. **Deploy.** Every later push to a branch gets its own preview URL.

## Local preview

Open `index.html` in a browser (for the in-browser JSX to load over `file://`,
a static server works best — e.g. `npx serve` if you have Node).
