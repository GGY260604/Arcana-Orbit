# Arcana Orbit

A privacy-first, low-compute interactive multi-method divination web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and the **Google Gemini API** — engineered for effortless **Vercel deployment** with **zero database** and **zero WebGL overhead**.

---

## Features

### Four Divination Systems
- **Tarot (塔罗牌) — 78 Cards**
  - Complete Rider-Waite-Smith deck (22 Major Arcana + 56 Minor Arcana across Wands, Cups, Swords, and Pentacles).
  - Switch between **Major Arcana Only (22)** for quick readings and the **Full 78-Card Deck**.
  - Supports **50% Upright / Reversed** orientation on draw and **Past · Present · Future** or **Situation · Action · Outcome** 3-card spreads.
- **Lenormand (雷诺曼卡) — 36 Cards**
  - Complete 36-card classic Lenormand deck in the interactive 3D ring.
- **Elder Futhark Runes (卢恩符文) — 24 Runes**
  - All 24 Elder Futhark runes (`ᚠ`–`ᛟ`) styled as carved stone tiles with **50% Upright / Reversed** orientation and **Overview · Challenge · Guidance** spreads.
- **Meihua Yishu / Coin I Ching (梅花易数 / 铜钱起卦) — 8 Trigrams & 64 Hexagrams**
  - **3-Coin Toss Mode:** Cast 6 lines from bottom (`Line 1`) to top (`Line 6`), starting at `0/6`, with animated bronze coins, Yin/Yang bars, and moving-line markers (`○` / `×`).
  - **Quick 2-Number Mode:** Enter two numbers (or roll random numbers) to generate a complete hexagram reading instantaneously.
  - Displays both the **Base Hexagram (本卦)** and **Changed Hexagram (变卦)** when moving lines occur.

### Interactive Low-Compute 3D Ring
- Built purely with **CSS 3D Transforms** (`perspective`, `transform-style: preserve-3d`, `rotateY`, `translateZ`) and **Framer Motion** for silky-smooth performance on desktop and mobile.
- Dynamic cylinder radius scaling adapts smoothly across 22-card, 24-rune, 36-card, and 78-card rings.
- Multi-stage **Shuffle Orbit** animation (`gathering` → `riffling` → `expanding`), pointer drag/swipe with momentum inertia, arrow buttons, mouse-wheel spinning, and 3D flip reveals into the 3 spread slots.

### Dual Theme & Bilingual Experience
- **Themes:** Switch seamlessly between **Modern Mystic Dark Mode** (midnight indigo & champagne gold) and **Celestial Parchment Light Mode** (warm ivory, bronze gold & indigo ink) via the header Sun/Moon toggle.
- **Languages:** Instant `EN / 中文` switcher updates all UI labels, spread titles, card/rune/hexagram metadata, and the AI interpretation language.

### Privacy-First, Zero-Database Architecture
- No Prisma, Supabase, PostgreSQL, or backend user storage.
- Past questions, drawn cards/hexagrams, and AI reading outputs are **never saved** to `localStorage` or any server.
- Optional querent context (`nickname`, `birthDate`, `birthTime`, `preferredMethod`) is stored solely in browser `localStorage` under `arcana_orbit_profile` inside `useEffect` (SSR-safe), with pure client-side Western Zodiac calculation and one-click **Clear Local Profile**.

### Resilient Gemini AI Proxy
- Single server-side Next.js Route Handler at `src/app/api/divination/route.ts` keeps `GEMINI_API_KEY` hidden from clients.
- Uses a **10-second `AbortController` timeout** per attempt and automatically falls back sequentially across:
  1. `gemini-3.8-flash`
  2. `gemini-4-hydrogen`
  3. `gemini-3.6-flash`
  4. `gemini-3.5-flash-lite`
  5. `gemini-3.1-flash-lite`
  6. `gemma-4-31b-it`
- Retries on `429`, `500`, `502`, `503`, `504`, timeouts, or network errors; returns immediately on `400`, `401`, or `403`; returns a friendly HTTP `429` message only if every model in the list is exhausted.
- Emits lightweight Vercel Custom Metrics (`divination.requests`, `divination.duration_ms`) via `@vercel/functions`.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript 5
- **UI & Styling:** React 19, Tailwind CSS v4, Framer Motion, Lucide React
- **Markdown & Observability:** `react-markdown`, `@vercel/functions`
- **Fonts:** `Cinzel`, `Inter`, and `Noto Sans SC` via `next/font/google`

---

## Getting Started

### Prerequisites
- **Node.js 22+** and `npm`
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` (or `.env`) and add your Gemini API key:

```bash
cp .env.example .env.local
```

```env
GEMINI_API_KEY=your_key_here
```

### 3. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint checks |
| `npx tsc --noEmit` | Run TypeScript type checking |

---

## Deploying to Vercel

1. Push this repository to GitHub (or deploy directly with the Vercel CLI).
2. Import the project in **Vercel**.
3. Add `GEMINI_API_KEY` in **Project Settings → Environment Variables**.
4. Deploy — no database or additional services are required.

---

## Project Structure

```text
├── .env.example
├── next.config.ts
├── package.json
└── src/
    ├── app/
    │   ├── api/divination/route.ts   # Gemini API proxy with multi-model fallback & metrics
    │   ├── globals.css               # Dual-theme gradients, starfield, & markdown styles
    │   ├── layout.tsx                # Google Fonts (Cinzel, Inter, Noto Sans SC) & metadata
    │   └── page.tsx                  # Entry page rendering ArcanaOrbitApp
    ├── components/
    │   ├── ArcanaOrbitApp.tsx        # Main interactive divination workflow, theme & language
    │   ├── CardRing3D.tsx            # Reusable 3D ring carousel, shuffle, drag/wheel & 3D flip
    │   ├── IChingToss.tsx            # 3-coin hexagram casting & 2-number Meihua Yishu mode
    │   ├── ProfileModal.tsx          # LocalStorage-only profile & zodiac drawer
    │   └── ReadingResult.tsx         # Drawn symbols summary & react-markdown renderer
    ├── data/
    │   ├── iching.ts                 # 8 Bagua trigrams & 64 King Wen hexagrams
    │   ├── lenormand.ts              # 36 Lenormand cards
    │   ├── runes.ts                  # 24 Elder Futhark runes
    │   └── tarot.ts                  # 78 Rider-Waite-Smith Tarot cards
    └── lib/
        ├── astrology.ts              # Client-side zodiac calculator & LocalStorage helpers
        ├── i18n.ts                   # English & Simplified Chinese UI copy
        └── prompts.ts                # System instruction & bilingual Gemini prompt builders
```

---

## Disclaimer

Arcana Orbit is designed for reflection, creative perspective, and entertainment. Readings should not be used as a substitute for professional medical, legal, psychological, or financial advice.
