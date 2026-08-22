# 20/20/20

A break-timer web app that enforces the **20-20-20 rule** — every 20 minutes,
look at something 20 feet away for 20 seconds — with a gamified reward system
to make the habit stick.

**Live demo:** [add your deployed link here]

---

## Why I Built This

I've had myopia for years and recently found out I have retinal holes and
lattice degeneration. My doctor's main advice for managing screen strain was
the 20/20/20 rule — but like most people, I'd forget to actually follow it
within the first 20 minutes of getting into focused work.

Generic pomodoro apps don't enforce breaks the way this specific rule needs —
they let you skip instantly, and the timing itself is unreliable once a tab
goes into the background. So I built something purpose-made for it: a
non-dismissible break overlay, accurate timing even when the tab isn't
focused, and a Forest-style reward system to make the habit rewarding instead
of annoying.

## Features

- **Precision 20-minute focus timer** — runs on a Web Worker so timing stays
  accurate even when the browser tab is backgrounded (regular `setInterval`
  throttles in inactive tabs)
- **Page Visibility–aware pausing** — the timer pauses automatically when
  you're away (tab hidden, laptop closed) instead of falsely triggering breaks
- **Full-screen break overlay** — a genuinely non-dismissible 20-second
  countdown with an audio cue and tab-title flashing, so it's hard to ignore
- **Forest view** — completed breaks grow a tree through multiple growth
  stages across 10 species, building a visual calendar of consistency
- **Streak tracking** — current and longest streaks, to make skipping breaks
  feel like a real loss
- **Weekly compliance report** — breaks completed vs. skipped, screen time
  covered, and a 7-day compliance breakdown

## Tech Stack

- **Frontend:** React (Vite), Web Workers, Notifications API, Page Visibility
  API
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)

## Architecture

```
client/   → React + Vite frontend
server/   → Express REST API
  models/ → BreakSession, DailyStats, UserStreak (Mongoose schemas)
```

## Screenshots

*(Add a GIF or screenshots of the timer, the break overlay, and the forest
view here — this matters more than people expect for a portfolio piece.)*

## Running Locally

### Prerequisites
- Node.js and npm
- A MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### Setup

```bash
# clone the repo
git clone https://github.com/<your-username>/20-20-20.git
cd 20-20-20

# install server deps
cd server && npm install

# install client deps
cd ../client && npm install
```

Create a `.env` file inside `server/` (see `.env.example`) with your MongoDB
connection string.

```bash
# run the backend
cd server && npm start

# run the frontend (separate terminal)
cd client && npm run dev
```

The app runs at `http://localhost:5173`, with the API at
`http://localhost:5050`.

## Deployment

- **Frontend:** deployed on [Vercel](https://vercel.com)
- **Backend:** deployed on [Render](https://render.com)
- **Database:** [MongoDB Atlas](https://www.mongodb.com/atlas) free tier

See `DEPLOYMENT.md` for the full step-by-step deployment guide.

## License

MIT — see `LICENSE`.
