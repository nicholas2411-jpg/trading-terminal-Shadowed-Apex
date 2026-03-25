# Trading Terminal

A Bloomberg-style **Next.js** market workspace: curated multi-exchange symbols, mock price surfaces for charts and tiles, optional delayed Yahoo-backed fundamentals and search, and a static **Learn** hub. Built for layout and UX experiments—not for live trading.

## Features

- **Heatmap** — Registry-wide performance tiles with mock live prices and sector grouping.
- **Screener** — Filter and sort registry assets with deterministic mock fundamentals.
- **Portfolio** — Positions with mock marks and P/L.
- **Asset pages** — Chart, compare, alerts, fundamentals/valuation (Yahoo where wired), order book and tape (mock).
- **Learn** — Beginner-friendly static articles (`/learn`, `/learn/[slug]`).
- **Settings** — Data mode toggle (UI + `localStorage`; not yet wired to fetchers).
- **Markets** — Overview dashboard (indices, FX, commodities, mini heatmap, quick links).
- **Auth (client mock)** — Sign-in / sign-out and guarded terminal routes via `localStorage`.

## Run locally

Prerequisites: **Node.js 20+** (LTS recommended) and **npm**.

```bash
cd trading-terminal
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run lint    # ESLint
npm run build   # Production build (same as Vercel)
npm start       # Serve production build (after npm run build)
```

### Environment variables (optional)

Yahoo API routes (`/api/yahoo/*`) expect server env as configured in your deployment (e.g. proxy or keys, depending on your setup). If unset, quote-dependent features may show errors or placeholders while mock price UI still works.

## Deploy to Vercel

1. Push this repository to **GitHub** (see [Git commands](#git-first-time-push-to-github) below).
2. In [Vercel](https://vercel.com/new), **Import** the GitHub repository.
3. Set **Root Directory** to the folder that contains `package.json` (if the repo is only this app, leave default).
4. Framework: **Next.js** (matches `vercel.json`).
5. Add any required **environment variables** for Yahoo routes if you use them.
6. Deploy. Vercel runs `npm run build` automatically.

Official guide: [Deploying Next.js to Vercel](https://vercel.com/docs/frameworks/nextjs).

## Project structure (high level)

- `app/` — App Router pages and API routes.
- `components/` — UI and feature panels.
- `lib/` — Stores, mock/registry data, hooks, real-data clients, Learn topics.
- `public/` — Static assets.
- `ws/` — WebSocket client stub (e.g. Binance placeholder).

## License

Private or add a license file as needed for your org.

---

### Git: first-time push to GitHub

From the `trading-terminal` directory (replace `YOUR_USER` and `YOUR_REPO`):

```bash
git add -A
git status
git commit -m "chore: prepare Trading Terminal for deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git push -u origin main
```

If the remote already exists, use `git remote set-url origin https://github.com/YOUR_USER/YOUR_REPO.git` instead of `git remote add`.
