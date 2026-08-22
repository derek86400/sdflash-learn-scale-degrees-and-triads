"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  generateAllScaleDegreeCards,
  generateAllTriadCards,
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
import type { UserProgressDocument } from "@/lib/firebase/progressMerge";
import { getProgressTimestamp } from "@/lib/firebase/progressMerge";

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
  getStats: (deckId?: string) => ReviewStats;
  startSession: (deckId: string) => void;
  endSession: () => void;
  revealAnswer: () => void;
  gradeCurrent: (rating: Rating) => void;
  setReviewMode: (mode: ReviewMode) => void;
  applySyncedProgress: (
    cards: Record<string, SRSCard>,
    settings: AppSettings
  ) => void;
  getProgressDocument: () => UserProgressDocument;
  getCurrentContent: () => FlashcardContent | null;
  getCurrentCard: () => SRSCard | null;
}

const DEFAULT_SETTINGS: AppSettings = {
  reviewMode: "selfGrade",
  dailyNewLimit: 20,
};

function contentKey(content: FlashcardContent): string {
  if (content.type === "triad") {
    return `triad:${content.root.letter}${content.root.accidental}:${content.quality}`;
  }
  return `scale:${content.keyRoot.letter}${content.keyRoot.accidental}:${content.keyMode}:${content.degree}`;
}

function buildInitialData() {
  const triadCards = generateAllTriadCards();
  const scaleCards = generateAllScaleDegreeCards();
  const allContent = [...triadCards, ...scaleCards];

  const content: Record<string, FlashcardContent> = {};
  const cards: Record<string, SRSCard> = {};

  for (const item of allContent) {
    const key = contentKey(item);
    content[key] = item;
    cards[key] = createSRSCard(key, "main", key);
  }

  const decks: Deck[] = [
    {
      id: "triads",
      name: "Triads",
      description: "Spell major, minor, diminished, and augmented triads.",
      cardIds: triadCards.map((card) => contentKey(card)),
    },
    {
      id: "scale-degrees",
      name: "Scale Degrees",
      description: "Identify diatonic scale degrees in major and minor keys.",
      cardIds: scaleCards.map((card) => contentKey(card)),
    },
    {
      id: "main",
      name: "Combined Drill",
      description: "Mixed triads and scale degree practice.",
      cardIds: allContent.map((card) => contentKey(card)),
    },
  ];

  return { decks, cards, content };
}

const seed = buildInitialData();

export function mergeStoredCards(
  savedCards: Record<string, SRSCard> | undefined
): Record<string, SRSCard> {
  const mergedCards = { ...seed.cards, ...(savedCards ?? {}) };

  for (const key of Object.keys(seed.content)) {
    if (!mergedCards[key]) {
      mergedCards[key] = seed.cards[key];
    }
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
        return getReviewStats(deckCards);
      },

      startSession: (deckId) => {
        const state = get();
        const deck = state.decks.find((item) => item.id === deckId);
        if (!deck) return;

        const deckCards = deck.cardIds
          .map((id) => state.cards[id])
          .filter(Boolean);
        const next = getNextCard(deckCards);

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
        const deckCards = (deck?.cardIds ?? [])
          .map((id) => (id === currentCardId ? updated : state.cards[id]))
          .filter(Boolean);

        const next = getNextCard(deckCards);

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

      applySyncedProgress: (cards, settings) => {
        set({
          cards: mergeStoredCards(cards),
          settings: {
            reviewMode: settings.reviewMode ?? DEFAULT_SETTINGS.reviewMode,
            dailyNewLimit:
              settings.dailyNewLimit ?? DEFAULT_SETTINGS.dailyNewLimit,
          },
        });
      },

      getProgressDocument: () => {
        const { cards, settings } = get();
        return {
          cards,
          settings,
          updatedAt: Math.max(
            getProgressTimestamp(cards),
            settings.updatedAt ?? 0
          ),
        };
      },

      getCurrentContent: () => {
        const state = get();
        const id = state.session.currentCardId;
        return id ? state.content[id] ?? null : null;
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
