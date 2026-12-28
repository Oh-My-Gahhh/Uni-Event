# QuestLearn — Gamified Education & Community Frontend

A vibrant, BYJU'S-inspired interactive frontend product where learners **study with visual labs, play real Phaser 3 2D educational games, compete in live tournaments, earn XP/coins/badges, and connect in a community hub**.

## Tech Stack
- **React 18** + **TypeScript** + **Vite 6**
- **Tailwind CSS** + custom **shadcn/ui-style** component primitives (`src/components/ui/`)
- **React Router v7** (`HashRouter` — ready for GitHub Pages deployment)
- **Zustand** (`persist` middleware backed by `localStorage`)
- **TanStack Query** (`src/services/api.ts` simulated async layer ready to swap for Express/Prisma/MySQL)
- **Phaser 3** embedded 2D HTML5 game engine (`src/game/`)
- **Recharts** analytics charts & **Lucide React** icons

## Real Playable Phaser 3 Games
1. **Math Blaster Galaxy** (`/games/math-blaster`) — Space shooter math arena with escalating waves, laser targeting, particle bursts, and combo multipliers.
2. **Memory Match Lab** (`/games/memory-lab`) — Flip-match STEM concept laboratory with animated card flips and efficiency bonuses.
3. **Quest Jump Runner** (`/games/quest-jump`) — Side-scrolling sky-island platformer with jump & double-jump physics, golden stars, gems, and hazards.

## Pages & Flows
- `/` — Landing Hero with grade selector & live interactive mini-quiz
- `/dashboard` — Personalized XP/streak goal hub, weekly Recharts graph, daily quests, quick play
- `/learn` & `/learn/:courseId` — Visual courses with live interactive labs (Parabola slider, Bohr Atom, Binary Search Stepper, Ohm's Law Circuit Bulb, Trig Unit Triangle) + inline quizzes
- `/games` & `/games/:gameId` — Phaser 3 Arcade & Play Arena with live React HUD + reward modal
- `/compete` — Animated Top-3 podium, leaderboard, and live simulated head-to-head quiz duels
- `/community` — Post achievements, study tips, Q&A, upvote, comment threads, and study squads
- `/rewards` — Coin Shop (avatar frames, streak freezes, titles) & Trophy Badge room
- `/profile` — Editable learner profile, avatar picker, and subject mastery breakdown

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
```
