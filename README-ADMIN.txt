KRYPTON HOSTING — VERCEL FIX

This ZIP preserves your existing website pages, design, CSS, animations, assets and admin UI. It replaces the persistent custom-server API with Vercel serverless API routes.

WHY THE PREVIOUS DEPLOYMENT FAILED
The old package depended on `node server.js`, in-memory login sessions, and writes to a local JSON file. Vercel runs API routes as serverless functions; it does not keep that custom server or process memory alive between requests, and local writes are not durable.

DEPLOY TO VERCEL
1. Extract this ZIP.
2. Import the `krypton-hosting-website` folder as the Vercel project root (or push its contents to the connected Git repository).
3. Create an Upstash Redis database using the Upstash console or Vercel Marketplace.
4. In Vercel → Project → Settings → Environment Variables, add:
   UPSTASH_REDIS_REST_URL = the database REST URL
   UPSTASH_REDIS_REST_TOKEN = the database REST token
   ADMIN_USER = admin (optional; defaults to admin)
   ADMIN_PASSWORD = your unique password, minimum 14 characters
   ADMIN_SALT = a long random secret
5. Apply variables to Production (and Preview if needed), save, and redeploy.
6. Visit https://YOUR-DOMAIN/admin/

VERCEL SETTINGS
- Framework Preset: Other
- Root Directory: krypton-hosting-website if your repository contains the parent folder; otherwise ./
- Build Command: leave blank/default
- Output Directory: leave blank/default
- Install Command: leave default
- Do not set `node server.js` as a Vercel start command.

DATA & API
The first successful API request seeds Redis with the included original `data/site-data.json`. Admin edits are stored in Redis and persist across deployments. Routes: GET /api/public-config, POST /api/login, POST /api/logout, GET/PUT /api/admin/data.

SECURITY
Never commit real passwords or Redis tokens. Admin cookies are HttpOnly, Secure and SameSite=Strict; sessions are stored in Redis and expire after 8 hours. Login attempts are rate-limited. Back up your Redis database periodically.

The old `server.js` remains in the project only for local development; Vercel production uses the `/api` serverless functions.
