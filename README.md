# Learning Tables

A playful, kid-friendly multiplication tables app for learning facts from **1 × 1** all the way to **15 × 12**. Children can explore a table, practise at their own pace with hints, and then take on a timed challenge.

## ✨ Features

### Learn
- Choose any table from **1 to 15**.
- See every fact from `× 1` to `× 12`, with an answers-on/answers-off switch for self-testing.
- Tap a fact to see it as equal groups of dots and as a skip-counting pattern.
- Hear a fact read aloud using the browser's speech support.
- Get a short, table-specific memory tip and jump straight into practice for that table.

### Practice
- Focus on all tables, a mixed range (`1–5`, `6–10`, `11–15`), or one specific table.
- Choose a 5, 10, or 15 question round.
- No timer, four big answer choices, optional hints, and instant explanations.
- Review every missed fact at the end and try the round again.
- Keyboard friendly: press `1`–`4` to answer.

### Challenge
- Three levels: **Sprout** (tables 1–5), **Star** (tables 1–10), and **Champion** (tables 1–15).
- A real countdown timer, points, and streak bonuses.
- Missing-number questions in the harder levels (for example, `7 × ? = 56`).
- High scores and best streaks saved for each level.

### Progress
- Stars and mastery labels for each of the 15 tables.
- Overall accuracy, correct-answer count, and challenge records.
- Everything is stored locally in `localStorage`; there are no accounts or network calls.

## 🚀 Getting started

Requires Node.js 24 or newer.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

## 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Type-checks and builds the production app into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | Runs TypeScript checks without building |
| `npm test` | Runs the unit and app tests with Vitest |
| `npm run test:watch` | Runs the tests in watch mode |

## 🧠 How mastery works

Each answer updates the two tables involved in that fact. A table earns:

- **1 star** after the first correct answer,
- **2 stars** at 5 correct answers with at least 65% accuracy,
- **3 stars** at 12 correct answers with at least 80% accuracy.

The header shows the total number of stars collected across all 15 tables (45 possible).

## 🛠 Tech stack

- React 19 + TypeScript
- Vite 8
- Vitest + Testing Library
- Self-hosted Fredoka and Nunito variable fonts
- Hand-drawn inline SVG mascot, icons, and CSS animations — no image assets or external APIs

## ♿ Accessibility

- Semantic buttons, links, switches, progress bars, and live feedback regions.
- Visible focus rings and keyboard shortcuts throughout the quizzes.
- Colour is never the only signal: correct and incorrect answers also show icons and text.
- Reduced-motion support via `prefers-reduced-motion`.
- Responsive layouts for phones, tablets, and desktops.
