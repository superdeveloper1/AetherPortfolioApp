# Deploy AETHER on Render

This repo is configured for a public Render deployment with a persistent SQLite catalog.

## What is included

- `render.yaml` defines a Render web service.
- `server.js` supports:
  - `PORT` from Render
  - `HOST=0.0.0.0` for public binding
  - `/healthz` for Render health checks
  - server-side owner admin login at `/api/admin/session`
  - protected catalog writes so only the authenticated owner can change products
- `catalog-db.js` supports `AETHER_DATA_DIR`, so the SQLite file can live on a mounted disk.
  - on first boot, if the mounted disk is empty, the app copies the repo's `data/aether.sqlite` snapshot into the disk

## Recommended deploy path

1. Push this project to a GitHub repository you control.
2. In Render, create a new Blueprint from that repository.
3. Let Render read `render.yaml`.
4. In the Blueprint env vars, set:
   - `AETHER_OWNER_EMAIL`
   - `AETHER_OWNER_PASSWORD`
5. Deploy the service.

## Result

- Public app URL:
  - `https://<your-service-name>.onrender.com`
- Public portfolio page:
  - `https://<your-service-name>.onrender.com/portfolio.html`
- Public storefront:
  - `https://<your-service-name>.onrender.com/`
- Admin:
  - `https://<your-service-name>.onrender.com/admin.html`

## Important note

The shared product catalog is persisted in SQLite on the Render disk mounted at `/var/data`.
That means products survive redeploys and restarts as long as the service keeps the same persistent disk.
The repo's `data/aether.sqlite` file is used only as the initial seed for a brand-new disk.

The admin login is now controlled by server environment variables, not by client-side JavaScript.
Do not deploy without setting `AETHER_OWNER_EMAIL` and `AETHER_OWNER_PASSWORD`.
