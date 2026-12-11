# Wortschatz

A spaced-repetition trainer for German vocabulary. I am learning German to work in Germany, so I built the tool I use every day — and I am building it in public, **one hour and one commit a day for 30 days**.

Day 5: 50 words, a flip card, keyboard control, a scheduling algorithm with tests, a deck that remembers where you stopped, filters for level and tags, words persisted in Postgres via Prisma, and a due-cards API endpoint.

![The deck, answer revealed](./docs/screenshot.png)

## Why this exists

Every portfolio app I built before this one stopped at the demo. Wortschatz is different in one way that matters: it has a real user on day one — me — and the roadmap is written down before the code, so progress is visible instead of claimed.

It also fills the gaps I actually get asked about in interviews: unit tests, a scheduling algorithm with invariants, CI, containers, migrations, auth, and a deployed instance that keeps working.

## What it does

- A deck of German words with article, plural, translation and an example sentence.
- Flip the card, move through the deck, track how many you have seen.
- Filter by level (A1/A2/B1) and tags — URL query drives it, so a filtered deck can be shared.
- Words persisted in Postgres via Prisma with `Word` and `Review` models.
- `GET /api/words/due` returns cards whose `dueAt` has passed, ordered oldest first.
- `src/lib/srs.ts` schedules each card with a small SM-2 variant: an ease factor, an interval, a repetition count and a lapse count. Four grades — again, hard, good, easy — produce four different distances. The function is pure and takes `now` as a parameter, which is what makes the 12 tests deterministic.
- `src/lib/progress.ts` survives a refresh: the card you stopped on and the number you have seen are written to `localStorage` and parsed defensively, so a stale or hand-edited entry falls back to card 1 instead of throwing. 8 more tests cover that. Each filter combination gets its own storage key.
- Progress lives in the browser until day 4, when it moves into Postgres and Prisma; the schedule becomes per user on day 17.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Vitest · GitHub Actions · Prisma · PostgreSQL · Docker
Coming on the roadmap: auth, Playwright.

## Run it

```bash
# Start the database
docker compose up -d

# Install dependencies and set up database
npm install
npx prisma migrate dev
npm run db:seed

# Run the app
npm run dev      # http://localhost:3000
npm test         # scheduling tests
npm run typecheck
```

The deck is seeded from `data/words.json` into Postgres via Prisma. The app currently reads from JSON for simplicity; API integration comes on day 5.

## The 30 days

See [PLAN.md](./PLAN.md). Each day is one task that fits in an hour and one commit that leaves `main` green.

## Rules I set for myself

1. One commit per day, and it has to change something a user can see or a test can catch.
2. If a day runs long, the commit gets smaller — not the day skipped.
3. `main` stays deployable. Experiments go on a branch.
4. The plan is public, so a missed day is visible. That is the point.

## Status

Day 5 of 30. Deployment on Vercel + Neon lands on day 7. CI runs typecheck, 23 tests and a production build on every push. Database runs via `docker compose up -d` and seeds with `npm run db:seed`. API endpoint at `/api/words/due` returns due cards.

---

Built by [Mahanandi Reddy](https://github.com/madhire34) · [LinkedIn](https://www.linkedin.com/in/mahanandi08/) · [Portfolio](https://madhire34.github.io)
