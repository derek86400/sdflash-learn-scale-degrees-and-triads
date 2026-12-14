# SDFlash

An Anki-inspired spaced repetition flashcard app for music theory speed-drilling.

## Features

- **Triads/7ths**: Spell major, minor, augmented, and diminished triads, then major 7, minor 7, and dominant 7 chords. Each group unlocks after the previous one, in a shuffled order
- **Chords in Every Key**: Recall every triad in each major and minor key, then the full seventh chords. Triads come first, cards are shuffled, and you rate the difficulty
- **Combined Drill**: Every exercise in the app, mixed together
- **Scale Degrees**: Identify diatonic degrees in major and minor keys
- **Key Signatures**: Read signatures on a treble staff and name the accidental notes on those same lines and spaces
- **Mode Formulas**: Identify and spell church-mode whole/half-step and scale-degree formulas
- **Ledger Lines**: Name notes on ledger lines above and below the treble and bass staves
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
- `npm run build` — production static export to `out/`
- `npm start` — serve the exported `out/` folder (this app uses `output: "export"`, so `next start` cannot be used)
- `npm run test` — run Vitest unit tests
- `npm run lint` — ESLint

## Architecture

- `src/lib/musicTheory.ts` — note parsing, triad spelling, scale degree, key signature, mode, and ledger-line generation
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
