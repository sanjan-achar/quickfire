# Quickfire — 15-Minute Personal Trainer

Responsive, installable iPhone-first PWA with **User Authentication** and **Cloudflare D1 Cloud Sync**, deployed together via **Cloudflare Workers with Static Assets** (`wrangler.jsonc` + `worker/index.ts`).

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Cloudflare Workers + D1 Setup

1. Create and apply the database schema to your D1 database (`quickfire-db`):

```bash
npx wrangler d1 execute quickfire-db --remote --file=./schema.sql
```

2. Configure `JWT_SECRET` in **Cloudflare Dashboard → Workers & Pages → quickfire → Settings → Variables and Secrets** (add a strong random string as a Secret), or via CLI:

```bash
npx wrangler secret put JWT_SECRET
```

3. Deploy (Cloudflare Workers Builds runs `npm run build` and `npx wrangler deploy` automatically on push to `main`).
