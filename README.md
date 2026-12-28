# QuestLearn

A gaming and education web app: topic quizzes, visual lessons, Phaser games, XP and rewards.

## Features
- Email and password accounts (passwords stored as salted scrypt hashes)
- Progress saved per account in PostgreSQL
- Practice quizzes in 8 topics with explanations, keyboard answers (1–3) and best scores
- Visual lessons and three Phaser games: Math Blaster, Memory Lab and Quest Jump
- Leaderboard of real accounts on the Practice page

## Stack
React 18, TypeScript, Vite, Tailwind CSS, Zustand, React Router, Phaser 3, Express 5, Prisma 7, PostgreSQL, Better Auth.

## Project structure
| Path | Contents |
|---|---|
| `src/pages` | Screens |
| `src/game` | Phaser scenes |
| `src/store` | App state |
| `src/data` | Lesson and quiz content |
| `src/AuthGate.tsx` | Login and progress sync |
| `server/src/index.ts` | API |
| `server/prisma/schema.prisma` | Database tables |

## Run locally
Needs Node.js 22 or newer and a running PostgreSQL server.

1. `npm install`
2. `cd server`, then `npm install`
3. Copy `.env.example` to `.env` and fill it in
4. `npm run db`, then `npx prisma generate`
5. `npm run dev`
6. In a second terminal, from the project root: `npm run dev`
7. Open http://localhost:5173

### Environment variables (`server/.env`)
| Name | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (URL-encode symbols in the password) |
| `BETTER_AUTH_SECRET` | Long random string; never commit it |
| `BETTER_AUTH_URL` | `http://localhost:5173` for local use |

## API
| Route | Purpose |
|---|---|
| `/api/auth/*` | Sign up, sign in, sign out |
| `GET`, `PUT /api/progress` | Load and save progress (signed in) |
| `GET /api/leaderboard` | Top 10 by XP (signed in) |

## Deploy on Render
Push to GitHub, then choose **New → Blueprint** in Render. `render.yaml` creates the web service and database. Free services sleep when idle and free databases expire after 30 days.

## Add a quiz topic
Add an entry to `src/data/topics.ts`: each question is `[question, correct, wrong, wrong, explanation]`.

## Troubleshooting
- `ECONNREFUSED` in Vite: the backend is not running.
- `P1000`: wrong database password. `P1001`: PostgreSQL is not running.

## Limitations
XP is calculated in the browser, so it can be tampered with. Community posts, duels and the Compete leaderboard are demo data.
