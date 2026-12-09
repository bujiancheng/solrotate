# SolRotate — Solana Long-Tail Sector Rotation & Media Terminal

Built for the **CoinGecko × Superteam Long Tail Hackathon (Analytics, Data & Media Track)**.

## What It Does
**SolRotate** transforms raw Solana long-tail DEX pool activity from the **CoinGecko Analyst API** into an editorial-grade sector rotation dashboard and media publishing engine:
- **Live Sector Rotation Matrix:** Classifies active Solana DEX pools into core narratives (`AI & Agents`, `Meme & Culture`, `DeFi & DEX`, `DePIN & Infra`, `LST & Core`) and scores capital rotation (`ROTATING IN` / `ACCUMULATING` / `NEUTRAL` / `ROTATING OUT`) using volume-weighted 1h/24h momentum, buy pressure, and liquidity velocity (`24h Vol / Liquidity`).
- **Top Capital Velocity Leaderboard:** Highlights long-tail pools with the highest capital turnover across Raydium, Orca, Meteora, and PumpSwap.
- **1-Click Media Publishing:** Auto-generates a ready-to-publish **Markdown Research Brief** (`/api/brief.md`) and a downloadable **1200×675 PNG Media Chart Card** for X, Substack, and crypto newsletters.

## Live Demo
- **Web App:** https://solrotate-web.vercel.app
- **Health Check:** https://solrotate-web.vercel.app/api/health
- **Live JSON API:** https://solrotate-web.vercel.app/api/rotation
- **Live Markdown Brief:** https://solrotate-web.vercel.app/api/brief.md

## Local Development
```bash
npm install
COINGECKO_API_KEY=your_key npm run dev
```
