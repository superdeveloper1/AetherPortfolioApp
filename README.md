# AETHER

AETHER is a portfolio storefront prototype with:

- a public storefront at `/`
- an owner-only admin workspace at `/admin.html`
- a case-study portfolio page at `/portfolio.html`

## Stack

- HTML, CSS, and modular vanilla JavaScript
- Node.js HTTP server
- SQLite catalog storage
- Playwright browser regression tests
- Render Blueprint deployment

## Local Run

```powershell
npm install
npm start
```

Default local URL:

- `http://127.0.0.1:4173/`
- `http://127.0.0.1:4173/admin.html`
- `http://127.0.0.1:4173/portfolio.html`

## Tests

```powershell
npm run test:browser
```

## Product Data

The repo includes `data/aether.sqlite` as the initial catalog snapshot.

- Local development uses that SQLite file directly.
- Public deploys use a persistent disk.
- On a brand-new deploy, the app copies `data/aether.sqlite` into the mounted disk once.
- After that, the mounted disk becomes the source of truth for products.

## Public Deploy

This repo is prepared for Render with `render.yaml`.

Required environment variables for admin access:

- `AETHER_OWNER_EMAIL`
- `AETHER_OWNER_PASSWORD`
- `AETHER_ADMIN_SESSION_SECRET`

Recommended public URLs after deploy:

- portfolio: `https://<service-name>.onrender.com/portfolio.html`
- storefront: `https://<service-name>.onrender.com/`
- admin: `https://<service-name>.onrender.com/admin.html`

More detail: see `DEPLOY_RENDER.md`.

## First Git Push

```powershell
git init -b main
git add .
git commit -m "Initial AETHER portfolio app"
git remote add origin <your-github-repo-url>
git push -u origin main
```
