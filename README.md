# SDFlash

An Anki-inspired spaced repetition flashcard app for music theory speed-drilling.

## Features

- **Triads**: Spell major, minor, diminished, and augmented triads with correct enharmonic spelling
- **Scale Degrees**: Identify diatonic degrees in major and minor keys
- **SRS Engine**: SM-2-style scheduler with New, Learning, Review, and Relearning states
- **Review Modes**: Self-grade or typed input with an interactive pitch keyboard
- **Keyboard Shortcuts**: Space to reveal, 1–4 to grade
- **Persistence**: Review progress is stored on this device (browser LocalStorage / app storage)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run test` — run Vitest unit tests
- `npm run lint` — ESLint

## Architecture

- `src/lib/musicTheory.ts` — note parsing, triad spelling, scale degree generation
- `src/lib/srsEngine.ts` — spaced repetition scheduling
- `src/store/deckStore.ts` — Zustand store with persistence
- `src/components/flashcard/` — review UI and pitch keyboard

## Keyboard Shortcuts (Review Session)

| Key | Action |
|-----|--------|
| Space | Reveal answer |
| 1 | Again |
| 2 | Hard |
| 3 | Good |
| 4 | Easy |
