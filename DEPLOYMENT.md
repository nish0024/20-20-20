# Deployment Guide

This deploys the app as: **Vercel** (frontend) + **Render** (backend) +
**MongoDB Atlas** (database) — all free-tier friendly.

## 1. MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a user with a strong password.
3. Under **Network Access**, add `0.0.0.0/0` (allow access from anywhere) —
   fine for a portfolio project; tighten later if needed.
4. Get your connection string from **Connect → Drivers**, it looks like:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/twenty-twenty-twenty`

## 2. Backend on Render

1. Push your code to GitHub first (see step 5 below if not done yet).
2. On [render.com](https://render.com), create a **New Web Service** and
   connect your GitHub repo.
3. Set:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add environment variables (Render dashboard → Environment):
   - `MONGODB_URI` → your Atlas connection string
   - `PORT` → `5050` (Render also injects its own `PORT`; make sure your
     Express app reads `process.env.PORT`)
   - `CLIENT_ORIGIN` → leave a placeholder for now, update after step 3
5. Deploy. Note the live URL Render gives you, e.g.
   `https://twenty-twenty-twenty-api.onrender.com`

## 3. Frontend on Vercel

1. On [vercel.com](https://vercel.com), import the same GitHub repo.
2. Set **Root Directory** to `client`.
3. Add an environment variable your client code reads for the API base URL,
   e.g. `VITE_API_URL=https://twenty-twenty-twenty-api.onrender.com`
   (update `client/src/api.js` to use this instead of a hardcoded
   `localhost:5050` if it isn't already).
4. Deploy. Vercel gives you a live URL, e.g.
   `https://twenty-twenty-twenty.vercel.app`

## 4. Connect the two

1. Go back to Render, update `CLIENT_ORIGIN` to your Vercel URL.
2. Make sure your Express server's CORS config allows that origin:
   ```js
   app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
   ```
3. Redeploy the backend so the CORS change takes effect.

## 5. Push polished code to GitHub (if not already)

```bash
cd 20-20-20
git init
git add .
git commit -m "Initial commit: 20/20/20 eye break app"
git branch -M main
git remote add origin https://github.com/<your-username>/20-20-20.git
git push -u origin main
```

Make sure `.env` is in `.gitignore` before this step — never commit your
MongoDB credentials.

## 6. Verify end-to-end

1. Open your live Vercel URL.
2. Let the timer run (or trigger a break early if you built a dev/test
   shortcut) and confirm the break overlay, audio cue, and forest growth all
   work against the deployed backend, not localhost.
3. Check the weekly report screen pulls real data from MongoDB Atlas.

## 7. Polish the README

Add your live Vercel link and a couple of screenshots/GIFs of the timer,
break overlay, and forest view to `README.md` — this is often the first
(and sometimes only) thing a reviewer looks at.
