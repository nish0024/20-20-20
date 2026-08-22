# 20/20/20

A break-timer web app that enforces the **20-20-20 rule** — every 20 minutes, look at something 20 feet away for 20 seconds — with a gamified reward system to protect your retina and make consistent eye relaxation stick.

**Live demo:** https://20-20-20-sable.vercel.app

> **Note:** The backend is hosted on Render's free tier, so the first load after a period of inactivity may take 30–60 seconds to spin up. Subsequent requests are instantaneous.

---

## Why I Built This

I've had myopia for years and recently found out I have retinal holes and lattice degeneration. My doctor's main advice for managing screen strain was the 20/20/20 rule — but like most people, I'd forget to actually follow it within the first 20 minutes of getting into focused coding or studying.

Generic pomodoro apps don't enforce breaks the way this specific clinical rule needs — they let you skip instantly, and timing itself is unreliable once a tab goes into the background. So I built something purpose-made for it: a non-dismissible break takeover overlay, accurate timing even when the tab is inactive, and a Forest-style reward system to make the habit rewarding instead of annoying.

---

## Features

- **Precision 20-minute focus timer** — runs on a Web Worker so timing stays accurate even when the browser tab is backgrounded (`setInterval` throttles in inactive tabs).
- **Page Visibility–aware pausing** — automatically pauses the timer when you're away (tab hidden, laptop closed) instead of falsely counting idle time toward breaks.
- **Full-screen break takeover overlay** — a genuinely non-dismissible 20-second countdown with an attention chime, Solfeggio 528Hz bell audio cue, and tab-title flashing (`👀 LOOK 20 FT AWAY!`).
- **Forest & Garden view** — completed breaks evolve your tree through 5 distinct growth stages across 10 botanical species (Sakura, Bonsai, Autumn Maple, Golden Ginkgo, etc.), building a visual calendar of consistency.
- **Streak tracking** — active and longest streaks with loss-prevention confirmation to ensure skipping feels like a real loss.
- **Weekly compliance report** — 7-day compliance %, total breaks completed vs. skipped, screen time tracked, and clinical retinal health insights.

---

## Visuals & Screenshots

### 1. Minimalist Focus Timer
*Clean, distraction-free countdown with live streak badge, today's tree growth status, and optometry insights.*

![Focus Timer Screen](./docs/timer-screen.png)

---

### 2. Full-Screen Break Takeover Overlay
*Deliberately locked 20-second countdown with ciliary muscle relaxation tips, Solfeggio audio cue, and tab title flasher.*

![Break Overlay Takeover](./docs/break-overlay.png)

---

### 3. Forest & Botanical Garden
*Calendar timeline grid displaying trees planted across days and weeks, with species inspector and botanical catalog.*

![Forest & Garden Timeline](./docs/forest-garden.png)

---

### 4. Weekly Clinical Compliance Report
*7-day breakdown of compliance %, daily completed break bar charts, and retinal health evaluation.*

![Weekly Compliance Report](./docs/weekly-report.png)

---

## Tech Stack

- **Frontend:** React (Vite), Web Workers, Web Audio API Synthesizer, HTML5 Notifications API, Page Visibility API, Vanilla CSS Design System
- **Backend:** Node.js, Express, REST API, CORS
- **Database:** MongoDB Atlas (Mongoose ODM)

---

## Architecture

```
20:20:20/
├── client/              # React + Vite frontend SPA
│   ├── src/
│   │   ├── components/  # TimerScreen, BreakOverlay, ForestView, WeeklyReport, TreeIllustration
│   │   ├── utils/       # Web Audio synthesizer, notification & tab flasher
│   │   ├── worker.js    # Precision background Web Worker timer
│   │   └── api.js       # Dynamic REST API client
├── server/              # Express backend
│   ├── models/          # BreakSession, DailyStats, UserStreak (Mongoose schemas)
│   └── routes/          # REST API endpoints (/api/stats, /api/breaks, /api/work)
└── docs/                # Architecture docs & application screenshots
```

---

## Running Locally

### Prerequisites
- Node.js (v18+) and npm
- Local MongoDB running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas connection string

### Setup

```bash
# 1. Clone repository
git clone https://github.com/nish0024/20-20-20.git
cd 20-20-20

# 2. Install dependencies
cd server && npm install
cd ../client && npm install
```

### Configure Environment Variables

Create `server/.env`:
```env
PORT=5050
MONGODB_URI=mongodb://127.0.0.1:27017/eyebreak_202020
CLIENT_ORIGIN=http://localhost:5173
```

Create `client/.env.local`:
```env
VITE_API_URL=http://localhost:5050
```

### Start Local Development Servers

```bash
# In terminal 1 (Backend API):
cd server && npm start

# In terminal 2 (Frontend Client):
cd client && npm run dev
```

App runs at `http://localhost:5173`, with API on `http://localhost:5050`.

---

## Deployment

- **Frontend:** Deployed on [Vercel](https://20-20-20-sable.vercel.app)
- **Backend:** Deployed on [Render](https://two0-20-20.onrender.com)
- **Database:** [MongoDB Atlas](https://www.mongodb.com/atlas) Free Tier

See `DEPLOYMENT.md` for the full deployment manual.

---

## License

MIT — see [LICENSE](./LICENSE).
