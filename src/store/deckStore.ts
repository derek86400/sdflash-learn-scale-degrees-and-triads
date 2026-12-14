"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  cardMixKey,
  chordIntroductionRank,
  generateAllDiatonicChordCards,
  generateAllKeySignatureCards,
  generateAllLedgerLineCards,
  generateAllModeFormulaCards,
  generateAllScaleDegreeCards,
  generateAllTriadCards,
  isSeventhChord,
  selectActiveChordCards,
  type FlashcardContent,
} from "@/lib/musicTheory";
import {
  createSRSCard,
  getNextCard,
  getReviewStats,
  reviewCard,
  type Deck,
  type Rating,
  type ReviewStats,
  type SRSCard,
} from "@/lib/srsEngine";
import {
  accumulateStudyTime,
  createDailyStudyTime,
  studyTimeForDay,
  type DailyStudyTime,
} from "@/lib/studyTime";
export type ReviewMode = "input" | "selfGrade";

export interface AppSettings {
  reviewMode: ReviewMode;
  dailyNewLimit: number;
  updatedAt?: number;
}

interface SessionState {
  activeDeckId: string | null;
  currentCardId: string | null;
  revealed: boolean;
  startedAt: number | null;
  reviewedCount: number;
}

interface DeckStore {
  decks: Deck[];
  cards: Record<string, SRSCard>;
  content: Record<string, FlashcardContent>;
  settings: AppSettings;
  session: SessionState;
  studyTime: DailyStudyTime;
  getStats: (deckId?: string) => ReviewStats;
  startSession: (deckId: string) => void;
  endSession: () => void;
  revealAnswer: () => void;
  gradeCurrent: (rating: Rating) => void;
  setReviewMode: (mode: ReviewMode) => void;
  addStudyTime: (ms: number, now?: number) => void;
  getTodayStudyMs: (now?: number) => number;
  getCurrentContent: () => FlashcardContent | null;
  getCurrentCard: () => SRSCard | null;
}

const DEFAULT_SETTINGS: AppSettings = {
  reviewMode: "selfGrade",
  dailyNewLimit: 20,
};

export function srsCardId(deckId: string, contentId: string): string {
  return `${deckId}::${contentId}`;
}

function contentKey(content: FlashcardContent): string {
  if (content.type === "triad") {
    return `triad:${content.root.letter}${content.root.accidental}:${content.quality}`;
  }
  if (content.type === "diatonicChord") {
    return `diatonic:${content.keyRoot.letter}${content.keyRoot.accidental}:${content.keyMode}:${content.degree}:${content.kind}`;
  }
  if (content.type === "keySignature") {
    return `keysig:${content.promptKind}:${content.keyRoot.letter}${content.keyRoot.accidental}:${content.keyMode}`;
  }
  if (content.type === "modeFormula") {
    return `mode:${content.promptKind}:${content.mode}`;
  }
  if (content.type === "ledgerLine") {
    return `ledger:${content.clef}:${content.letter}${content.octave}`;
  }
  return `scale:${content.keyRoot.letter}${content.keyRoot.accidental}:${content.keyMode}:${content.degree}`;
}

function buildInitialData() {
  const spellingCards = generateAllTriadCards();
  const diatonicCards = generateAllDiatonicChordCards();
  const triadCards = [
    ...spellingCards.filter((card) => !isSeventhChord(card.quality)),
    ...diatonicCards.filter((card) => card.kind === "triad"),
  ];
  const seventhCards = [
    ...spellingCards.filter((card) => isSeventhChord(card.quality)),
    ...diatonicCards.filter((card) => card.kind === "seventh"),
  ];
  const scaleCards = generateAllScaleDegreeCards();
  const keySignatureCards = generateAllKeySignatureCards();
  const modeFormulaCards = generateAllModeFormulaCards();
  const ledgerLineCards = generateAllLedgerLineCards();
  const allContent = [
    ...triadCards,
    ...diatonicCards,
    ...scaleCards,
    ...keySignatureCards,
    ...modeFormulaCards,
    ...ledgerLineCards,
  ];

  const content: Record<string, FlashcardContent> = {};
  const cards: Record<string, SRSCard> = {};

  for (const item of allContent) {
    content[contentKey(item)] = item;
  }

  function registerDeck(deckId: string, items: FlashcardContent[]): string[] {
    return items.map((item) => {
      const key = contentKey(item);
      const id = srsCardId(deckId, key);
      cards[id] = createSRSCard(id, deckId, key);
      return id;
    });
  }

  const decks: Deck[] = [
    {
      id: "triads",
      name: "Triads",
      description:
        "Major, minor, augmented, and diminished triads on every root, then the triad of every degree in each major and minor key. Each group unlocks after the previous one, and the cards are shuffled.",
      cardIds: registerDeck("triads", triadCards),
    },
    {
      id: "sevenths",
      name: "7ths",
      description:
        "Major 7, minor 7, and dominant 7 chords on every root, then the seventh chord of every degree in each major and minor key. Each group unlocks after the previous one, and the cards are shuffled.",
      cardIds: registerDeck("sevenths", seventhCards),
    },
    {
      id: "scale-degrees",
      name: "Scale Degrees",
      description: "Identify diatonic scale degrees in major and minor keys.",
      cardIds: registerDeck("scale-degrees", scaleCards),
    },
    {
      id: "key-signatures",
      name: "Key Signatures",
      description:
        "Read key signatures on the staff and name the accidental notes.",
      cardIds: registerDeck("key-signatures", keySignatureCards),
    },
    {
      id: "mode-formulas",
      name: "Mode Formulas",
      description:
        "Name church modes from whole/half-step and scale-degree formulas.",
      cardIds: registerDeck("mode-formulas", modeFormulaCards),
    },
    {
      id: "ledger-lines",
      name: "Ledger Lines",
      description:
        "Identify notes on ledger lines above and below the treble and bass staves.",
      cardIds: registerDeck("ledger-lines", ledgerLineCards),
    },
    {
      id: "main",
      name: "Combined Drill",
      description:
        "Every exercise: triads, 7ths, scale degrees, key signatures, modes, and ledger lines.",
      cardIds: registerDeck("main", allContent),
    },
  ];

  return { decks, cards, content };
}

const seed = buildInitialData();

function compareChordIntroduction(a: SRSCard, b: SRSCard): number {
  const aRank = seed.content[a.contentId]
    ? chordIntroductionRank(seed.content[a.contentId])
    : null;
  const bRank = seed.content[b.contentId]
    ? chordIntroductionRank(seed.content[b.contentId])
    : null;
  if (aRank != null && bRank != null && aRank !== bRank) return aRank - bRank;
  return cardMixKey(a.contentId) - cardMixKey(b.contentId);
}

function compareShuffled(a: SRSCard, b: SRSCard): number {
  return cardMixKey(a.contentId) - cardMixKey(b.contentId);
}

function cardsReadyToStudy(cards: SRSCard[], deckId?: string): SRSCard[] {
  if (deckId === "main") return cards;
  return selectActiveChordCards(cards, seed.content);
}

export function mergeStoredCards(
  savedCards: Record<string, SRSCard> | undefined
): Record<string, SRSCard> {
  const saved = savedCards ?? {};
  const mergedCards: Record<string, SRSCard> = {};

  for (const [id, seedCard] of Object.entries(seed.cards)) {
    const previousLocations = [
      saved[id],
      saved[seedCard.contentId],
      seedCard.deckId === "sevenths"
        ? saved[`triads::${seedCard.contentId}`]
        : undefined,
      seedCard.contentId.startsWith("diatonic:")
        ? saved[`chords-in-keys::${seedCard.contentId}`]
        : undefined,
    ];
    const source = previousLocations.find((card) => card != null) ?? seedCard;
    mergedCards[id] = {
      ...source,
      id,
      deckId: seedCard.deckId,
      contentId: seedCard.contentId,
    };
  }

  return mergedCards;
}

export const useDeckStore = create<DeckStore>()(
  persist(
    (set, get) => ({
      decks: seed.decks,
      cards: seed.cards,
      content: seed.content,
      settings: DEFAULT_SETTINGS,
      studyTime: createDailyStudyTime(),
      session: {
        activeDeckId: null,
        currentCardId: null,
        revealed: false,
        startedAt: null,
        reviewedCount: 0,
      },

      getStats: (deckId) => {
        const state = get();
        const ids =
          deckId != null
            ? state.decks.find((deck) => deck.id === deckId)?.cardIds ?? []
            : Object.keys(state.cards);
        const deckCards = ids.map((id) => state.cards[id]).filter(Boolean);
        const stats = getReviewStats(
          cardsReadyToStudy(deckCards, deckId),
          Date.now(),
          state.settings.dailyNewLimit
        );
        return { ...stats, total: deckCards.length };
      },

      startSession: (deckId) => {
        const state = get();
        const deck = state.decks.find((item) => item.id === deckId);
        if (!deck) return;

        const deckCards = cardsReadyToStudy(
          deck.cardIds.map((id) => state.cards[id]).filter(Boolean),
          deckId
        );
        const next = getNextCard(
          deckCards,
          Date.now(),
          state.settings.dailyNewLimit,
          null,
          deckId === "main" ? compareShuffled : compareChordIntroduction
        );

        set({
          session: {
            activeDeckId: deckId,
            currentCardId: next?.id ?? null,
            revealed: false,
            startedAt: Date.now(),
            reviewedCount: 0,
          },
        });
      },

      endSession: () => {
        set({
          session: {
            activeDeckId: null,
            currentCardId: null,
            revealed: false,
            startedAt: null,
            reviewedCount: 0,
          },
        });
      },

      revealAnswer: () => {
        set((state) => ({
          session: { ...state.session, revealed: true },
        }));
      },

      gradeCurrent: (rating) => {
        const state = get();
        const { currentCardId, activeDeckId } = state.session;
        if (!currentCardId || !activeDeckId) return;

        const current = state.cards[currentCardId];
        if (!current) return;

        const updated = reviewCard(current, rating);
        const deck = state.decks.find((item) => item.id === activeDeckId);
        const deckCards = cardsReadyToStudy(
          (deck?.cardIds ?? [])
            .map((id) => (id === currentCardId ? updated : state.cards[id]))
            .filter(Boolean),
          activeDeckId
        );

        const next = getNextCard(
          deckCards,
          Date.now(),
          state.settings.dailyNewLimit,
          currentCardId,
          activeDeckId === "main" ? compareShuffled : compareChordIntroduction
        );

        set({
          cards: { ...state.cards, [currentCardId]: updated },
          session: {
            ...state.session,
            currentCardId: next?.id ?? null,
            revealed: false,
            reviewedCount: state.session.reviewedCount + 1,
          },
        });
      },

      setReviewMode: (mode) => {
        set((state) => ({
          settings: {
            ...state.settings,
            reviewMode: mode,
            updatedAt: Date.now(),
          },
        }));
      },

      addStudyTime: (ms, now = Date.now()) => {
        set((state) => ({
          studyTime: accumulateStudyTime(state.studyTime, ms, now),
        }));
      },

      getTodayStudyMs: (now = Date.now()) => {
        return studyTimeForDay(get().studyTime, now);
      },

      getCurrentContent: () => {
        const state = get();
        const card = get().getCurrentCard();
        return card ? state.content[card.contentId] ?? null : null;
      },

      getCurrentCard: () => {
        const state = get();
        const id = state.session.currentCardId;
        return id ? state.cards[id] ?? null : null;
      },
    }),
    {
      name: "sdflash-storage",
      partialize: (state) => ({
        cards: state.cards,
        settings: state.settings,
        studyTime: state.studyTime,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<DeckStore> | undefined;

        return {
          ...current,
          ...saved,
          decks: seed.decks,
          content: seed.content,
          cards: mergeStoredCards(saved?.cards),
          settings: { ...DEFAULT_SETTINGS, ...(saved?.settings ?? {}) },
          studyTime: saved?.studyTime ?? current.studyTime,
          session: current.session,
        };
      },
    }
  )
);

export function useStoreHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (useDeckStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }

    return useDeckStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
  }, []);

  return hydrated;
}
