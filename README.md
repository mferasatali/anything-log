# Anything Log

Angular + Supabase app: log **anything** (fuel, calls, promises, health…) with login, custom types, search, and CSV export.

## Stack
- Angular 19 (standalone)
- Supabase Auth + Postgres (RLS)
- GitHub Pages friendly (`/anything-log/` base href)

## Setup Supabase
1. Create a free project at [supabase.com](https://supabase.com)
2. SQL Editor → run [`supabase/schema.sql`](./supabase/schema.sql)
3. Project Settings → API → copy **URL** + **anon public** key
4. Paste into:
   - `src/environments/environment.ts` (local)
   - `src/environments/environment.prod.ts` (GitHub Pages build)

```ts
supabaseUrl: 'https://xxxx.supabase.co',
supabaseAnonKey: 'eyJhbGciOi...',
```

5. Auth → Providers → Email enabled (confirm email optional for faster demo)

## Local
```bash
npm install
npm start
```
Open http://localhost:4200

## Build for GitHub Pages
```bash
npm run build:pages
```
Output: `dist/anything-log/browser` (+ `404.html` for SPA routes)

## Deploy
1. Push this repo to `mferasatali/anything-log`
2. GitHub → Settings → Pages → Deploy from branch `gh-pages` **or** use Actions / manual upload of `browser` folder to `gh-pages`
3. Site: `https://mferasatali.github.io/anything-log/`

Quick manual:
```bash
npm run deploy:pages
```
(requires `npx angular-cli-ghpages` on first run via the script)
