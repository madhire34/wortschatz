# 30 days, one hour each

One row = one evening. Each row is a commit message you can type as-is, and a task small enough to finish in an hour even on a bad day.

If an hour isn't enough, cut the task in half and commit the half. A small commit is worth more than a perfect day that never lands.

## The hour itself

| Minutes | What |
|---|---|
| 0–5 | Open the plan, read today's row, decide the smallest version that still counts |
| 5–40 | Build it. No refactoring detours, no new dependencies unless the row says so |
| 40–50 | `npm test` and click through it in the browser. Fix what broke |
| 50–55 | `npm run typecheck && npm run build` — the same three commands CI runs |
| 55–60 | Commit with the message from the row, push, done |

If 55 minutes in it still doesn't build, commit what passes and finish tomorrow. An unbroken chain of small commits beats a perfect week that dies on day 3.

## Week 1 — a working slice

| Day | Task (≈60 min) | Commit |
|---|---|---|
| 1 | Scaffold Next.js + Tailwind, render 50 words as flip cards, keyboard control, SRS maths with tests. **Done.** | `feat: card deck and srs scheduling` |
| 2 | Remember position and "seen" count in `localStorage`, so a refresh doesn't throw you back to card 1. **Done.** | `feat: keep deck position across reloads` |
| 3 | Filter bar: level (A1/A2/B1) and tag. URL query drives it, so a filtered deck can be shared. | `feat: filter deck by level and tag` |
| 4 | Add Postgres via `docker-compose.yml` and Prisma. Schema: `Word`, `Review`. Migrate + seed from `words.json`. | `feat: persist words in postgres` |
| 5 | `GET /api/words/due` — returns cards whose `dueAt` has passed, ordered oldest first. | `feat: due-cards endpoint` |
| 6 | Wire the deck to the API. Loading skeleton, error state, retry button. | `feat: fetch cards from the api` |
| 7 | Deploy: Vercel + Neon free tier. Env vars, migrations in the build step, README link. | `chore: deploy to vercel and neon` |

## Week 2 — the scheduling core

| Day | Task (≈60 min) | Commit |
|---|---|---|
| 8 | First real scheduling unit test against the database types (not just the pure function). | `test: scheduling against persisted cards` |
| 9 | Grade buttons that post a review and update the next due date. Again/Hard/Good/Easy. | `feat: grade a card and reschedule` |
| 10 | Day boundary: a card due "tomorrow" must not appear at 00:05 because the server is in UTC. Store a `dayStart` per user. | `fix: day boundary in utc vs local time` |
| 11 | Invariant tests: intervals monotonic per grade, never negative, never above 365. | `test: scheduling invariants` |
| 12 | Validate `POST /api/review` with zod; return 400 on junk instead of 500. | `feat: validate review payload` |
| 13 | Streak counter: consecutive days with at least one review, displayed in the header. | `feat: daily streak` |
| 14 | Empty states everywhere: no cards due, no reviews yet, first run. | `feat: empty states` |

## Week 3 — real users

| Day | Task (≈60 min) | Commit |
|---|---|---|
| 15 | Auth: email + password with argon2, session in an httpOnly cookie. | `feat: email and password auth` |
| 16 | Sign-up and sign-in screens, with honest error messages. | `feat: auth screens` |
| 17 | Scope words and reviews per user; unique constraint on (userId, wordId). | `feat: per-user deck` |
| 18 | Rate-limit login attempts (5 per 15 min per IP), and say so when it trips. | `feat: rate limit login` |
| 19 | Playwright: sign up → review three cards → reload → streak is 1. | `test: e2e happy path` |
| 20 | Accessibility pass: single tab stop on the card, aria-live on reveal, visible focus, contrast check. | `a11y: keyboard and screen reader` |
| 21 | Error boundary and a 404 page that looks like the app, not like Next. | `feat: error boundary` |

## Week 4 — make it look like a product

| Day | Task (≈60 min) | Commit |
|---|---|---|
| 22 | GitHub Actions: typecheck, tests, build on every PR. | `ci: test and build on pr` |
| 23 | Dockerfile + compose for app + database; one command to bring the whole thing up. | `chore: dockerize app and db` |
| 24 | Structured logs with a request id; log the review path end to end. | `feat: structured logging` |
| 25 | Grow the deck to 300 words, A1→B1, still hand-checked for articles and plurals. | `data: seed 300 words` |
| 26 | Stats page: reviews per day as a heatmap, retention per grade. | `feat: stats page` |
| 27 | Export and import progress as CSV. | `feat: csv export/import` |
| 28 | `docs/adr/001-srs-choice.md` — why SM-2 and not FSRS, and what would make me switch. Architecture sketch in the README. | `docs: architecture and adr` |
| 29 | Lighthouse pass: bundle size, lazy-load the stats page, font loading. | `perf: trim bundle` |
| 30 | 20-second screen recording, README GIF, LinkedIn post, pin the repo. | `docs: demo and post` |

## What the 30 days are worth

By day 30 the repo has: a tested scheduling algorithm, a real schema with migrations, auth, CI, Docker, an ADR, and a deployed link. That is the list of things a junior CV usually lacks — and every item is a story you can tell in an interview, because you wrote it.
