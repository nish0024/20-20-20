# Project: 20/20/20 Eye Break App

## Context
I have myopia and recently found out I have retinal holes/lattices. My doctor
recommended the 20/20/20 rule for screen use: every 20 minutes, look at
something 20 feet away for 20 seconds. I'm on my laptop constantly for
studying/coding, so I need a tool that actually enforces this instead of
letting me ignore it.

I want a web app inspired by pomofocus.io (timer UX/simplicity) and the
Forest app (gamified consistency reward), built specifically around the
20/20/20 rule rather than generic pomodoro.

## Tech Stack
- **MERN**: MongoDB, Express, React, Node.js
- Standard REST API between client and server
- MongoDB for persisting user break history/streak data (single-user is fine
  for v1; design the schema so multi-user auth could be bolted on later)

## Core Loop
1. A 20-minute work timer runs continuously while the app is open.
2. When it hits zero, trigger a **break event**:
   - Full-screen overlay takes over the viewport (not a dismissible toast) —
     it should be deliberately hard to skip instantly, since the whole point
     is forcing the pause.
   - A distinct audio cue plays when the break starts.
   - The browser tab title flashes (e.g. "👀 LOOK AWAY!") so it's noticeable
     even if the tab isn't focused.
   - If the Notifications API permission is granted, fire a system-level
     notification too, in case the tab is backgrounded.
3. The overlay shows a 20-second countdown. The "mark complete" / "close"
   button should be disabled/hidden until the 20 seconds elapse — no
   instant-dismiss.
4. After the break completes, the 20-minute work timer restarts automatically.
5. If the user's away (tab hidden, laptop lid closed, etc.), pause the work
   timer using the Page Visibility API so breaks aren't falsely triggered
   while away — don't count idle time toward the 20 minutes.

## Timing Accuracy Requirement
`setInterval` throttles in background/inactive tabs, which would break a
20-minute cycle. Use a **Web Worker** to run the countdown so timing stays
accurate regardless of tab focus state.

## Gamification / Rewards
- Each completed break grows a tree (visual, incremental growth animation
  or stages — sapling → small tree → full tree).
- Each full day of consistent breaks adds a new tree to a **forest/garden
  view** — a calendar-style visual grid showing one tree per day, so the
  user can see weeks/months of consistency at a glance.
- Track **streaks**: consecutive days with all breaks completed (no skips).
  Display current streak and longest streak prominently — losing a streak
  should feel like a real loss, not just a stat resetting quietly.
- Small variety in reward visuals over time (different tree species, an
  occasional rare plant/flower) so the reward doesn't go stale after the
  first couple weeks.

## Compliance Tracking / Data
Since this is tied to an actual health need, log meaningful data, not just
the timer state:
- Breaks completed vs. breaks skipped, per day
- Total screen time covered by the app per day
- Current streak, longest streak
- A **weekly report view**: compliance %, total breaks taken, longest streak
  that week

This data should be stored in MongoDB (not just localStorage) so it persists
across sessions/devices and could later support auth-based multi-user use.

## Suggested Data Model (starting point, adjust as needed)
- `BreakSession`: userId (optional for v1), timestamp, completed (bool),
  skipped (bool), duration
- `DailyStats`: date, breaksCompleted, breaksSkipped, streakDay (bool),
  totalScreenTimeMinutes
- `UserStreak`: currentStreak, longestStreak, lastActiveDate

## UI/UX Notes
- Keep the main screen as minimal as pomofocus.io — timer front and center,
  no clutter.
- The forest/garden view should be a separate tab/screen from the main timer.
- Weekly report can be a simple stats screen, not over-designed — clarity
  over decoration.
- Mobile-responsive isn't a priority for v1 since this is primarily a
  laptop-use tool, but shouldn't be broken on smaller screens either.

## Scope for v1 (please build in this order)
1. Core 20-min work timer + 20-sec break overlay loop (Web Worker-based,
   Page Visibility API-aware)
2. Audio cue + tab title flash + Notifications API
3. MongoDB persistence for break sessions and daily stats
4. Streak tracking + display
5. Forest/garden calendar view
6. Weekly compliance report screen
7. Reward visual variety (nice-to-have, can come last)

Please scaffold the MERN project structure first (client/server folders,
package.json for both, basic Express API routes, MongoDB connection), then
build the core timer loop before touching the gamification/reporting layers.
