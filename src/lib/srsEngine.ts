export type CardState = "new" | "learning" | "review" | "relearning";
export type Rating = 1 | 2 | 3 | 4;

export interface ReviewLog {
  timestamp: number;
  rating: Rating;
  interval: number;
  easeFactor: number;
}

export interface SRSCard {
  id: string;
  deckId: string;
  contentId: string;
  state: CardState;
  due: number;
  interval: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  learningStep: number;
  createdAt: number;
  updatedAt: number;
  reviewLogs: ReviewLog[];
}

export interface Deck {
  id: string;
  name: string;
  description: string;
  cardIds: string[];
}

export interface ReviewStats {
  new: number;
  learning: number;
  review: number;
  due: number;
  total: number;
}

const LEARNING_STEPS_MS = [60_000, 600_000];
const GRADUATING_INTERVAL_DAYS = 1;
const EASY_INTERVAL_DAYS = 4;
const MIN_EASE = 1.3;
const DEFAULT_EASE = 2.5;

function daysToMs(days: number): number {
  return days * 24 * 60 * 60 * 1000;
}

function addMs(base: number, ms: number): number {
  return base + ms;
}

function addDays(base: number, days: number): number {
  return addMs(base, daysToMs(days));
}

export function createSRSCard(
  id: string,
  deckId: string,
  contentId: string,
  now = Date.now()
): SRSCard {
  return {
    id,
    deckId,
    contentId,
    state: "new",
    due: now,
    interval: 0,
    easeFactor: DEFAULT_EASE,
    repetitions: 0,
    lapses: 0,
    learningStep: 0,
    createdAt: now,
    updatedAt: now,
    reviewLogs: [],
  };
}

function appendLog(card: SRSCard, rating: Rating, now: number): SRSCard {
  return {
    ...card,
    reviewLogs: [
      ...card.reviewLogs,
      {
        timestamp: now,
        rating,
        interval: card.interval,
        easeFactor: card.easeFactor,
      },
    ],
    updatedAt: now,
  };
}

function scheduleLearning(card: SRSCard, now: number, stepIndex: number): SRSCard {
  const step = LEARNING_STEPS_MS[Math.min(stepIndex, LEARNING_STEPS_MS.length - 1)];
  return {
    ...card,
    state: card.state === "review" ? "relearning" : "learning",
    learningStep: stepIndex,
    due: addMs(now, step),
    interval: 0,
  };
}

function graduateToReview(
  card: SRSCard,
  now: number,
  intervalDays: number
): SRSCard {
  return {
    ...card,
    state: "review",
    learningStep: 0,
    interval: intervalDays,
    repetitions: card.repetitions + 1,
    due: addDays(now, intervalDays),
  };
}

function handleAgain(card: SRSCard, now: number): SRSCard {
  return {
    ...scheduleLearning(card, now, 0),
    lapses: card.lapses + 1,
    easeFactor: Math.max(MIN_EASE, card.easeFactor - 0.2),
    repetitions: 0,
  };
}

function handleHard(card: SRSCard, now: number): SRSCard {
  if (card.state === "new" || card.state === "learning" || card.state === "relearning") {
    const nextStep = Math.min(card.learningStep, LEARNING_STEPS_MS.length - 1);
    return scheduleLearning(
      { ...card, easeFactor: Math.max(MIN_EASE, card.easeFactor - 0.15) },
      now,
      nextStep
    );
  }

  const interval = Math.max(1, Math.round(card.interval * 1.2));
  return {
    ...graduateToReview(
      { ...card, easeFactor: Math.max(MIN_EASE, card.easeFactor - 0.15) },
      now,
      interval
    ),
    interval,
  };
}

function handleGood(card: SRSCard, now: number): SRSCard {
  if (card.state === "new") {
    return scheduleLearning(card, now, 0);
  }

  if (card.state === "learning" || card.state === "relearning") {
    const nextStep = card.learningStep + 1;
    if (nextStep >= LEARNING_STEPS_MS.length) {
      return graduateToReview(card, now, GRADUATING_INTERVAL_DAYS);
    }
    return scheduleLearning(card, now, nextStep);
  }

  const interval = Math.max(1, Math.round(card.interval * card.easeFactor));
  return graduateToReview(card, now, interval);
}

function handleEasy(card: SRSCard, now: number): SRSCard {
  if (card.state === "new" || card.state === "learning" || card.state === "relearning") {
    return graduateToReview(
      { ...card, easeFactor: card.easeFactor + 0.15 },
      now,
      EASY_INTERVAL_DAYS
    );
  }

  const interval = Math.max(
    card.interval + 1,
    Math.round(card.interval * card.easeFactor * 1.3)
  );

  return {
    ...graduateToReview({ ...card, easeFactor: card.easeFactor + 0.15 }, now, interval),
    interval,
  };
}

export function reviewCard(
  card: SRSCard,
  rating: Rating,
  now = Date.now()
): SRSCard {
  let updated = { ...card };

  switch (rating) {
    case 1:
      updated = handleAgain(updated, now);
      break;
    case 2:
      updated = handleHard(updated, now);
      break;
    case 3:
      updated = handleGood(updated, now);
      break;
    case 4:
      updated = handleEasy(updated, now);
      break;
  }

  return appendLog(updated, rating, now);
}

export const DEFAULT_DAILY_NEW_LIMIT = 20;

export function isDue(card: SRSCard, now = Date.now()): boolean {
  return card.due <= now;
}

export function startOfLocalDay(now: number): number {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function introducedToday(card: SRSCard, now: number): boolean {
  const firstReview = card.reviewLogs[0];
  return firstReview != null && firstReview.timestamp >= startOfLocalDay(now);
}

export interface StudyQueueOptions {
  now?: number;
  dailyNewLimit?: number;
  excludeId?: string | null;
  compareNew?: (a: SRSCard, b: SRSCard) => number;
}

export function getStudyQueue(
  cards: SRSCard[],
  options: StudyQueueOptions = {}
): SRSCard[] {
  const now = options.now ?? Date.now();
  const dailyNewLimit = options.dailyNewLimit ?? DEFAULT_DAILY_NEW_LIMIT;
  const excludeId = options.excludeId ?? null;

  const available = cards.filter((card) => card.id !== excludeId);
  const remainingNew = Math.max(
    0,
    dailyNewLimit - available.filter((card) => introducedToday(card, now)).length
  );

  const learningDue = available
    .filter(
      (card) =>
        (card.state === "learning" || card.state === "relearning") &&
        isDue(card, now)
    )
    .sort((a, b) => a.due - b.due);

  const reviewDue = available
    .filter((card) => card.state === "review" && isDue(card, now))
    .sort((a, b) => a.due - b.due);

  const newCards = available
    .filter((card) => card.state === "new")
    .sort((a, b) => {
      const custom = options.compareNew?.(a, b) ?? 0;
      if (custom !== 0) return custom;
      return a.createdAt - b.createdAt || a.id.localeCompare(b.id);
    })
    .slice(0, remainingNew);

  return [...learningDue, ...reviewDue, ...newCards];
}

export function getReviewStats(
  cards: SRSCard[],
  now = Date.now(),
  dailyNewLimit = DEFAULT_DAILY_NEW_LIMIT
): ReviewStats {
  const queue = getStudyQueue(cards, { now, dailyNewLimit });

  return {
    new: queue.filter((card) => card.state === "new").length,
    learning: cards.filter(
      (card) => card.state === "learning" || card.state === "relearning"
    ).length,
    review: queue.filter((card) => card.state === "review").length,
    due: queue.length,
    total: cards.length,
  };
}

export function sortCardsForReview(
  cards: SRSCard[],
  now = Date.now(),
  dailyNewLimit = DEFAULT_DAILY_NEW_LIMIT
): SRSCard[] {
  return getStudyQueue(cards, { now, dailyNewLimit });
}

export function getNextCard(
  cards: SRSCard[],
  now = Date.now(),
  dailyNewLimit = DEFAULT_DAILY_NEW_LIMIT,
  excludeId?: string | null,
  compareNew?: (a: SRSCard, b: SRSCard) => number
): SRSCard | null {
  return (
    getStudyQueue(cards, { now, dailyNewLimit, excludeId, compareNew })[0] ??
    null
  );
}

export function formatInterval(days: number): string {
  if (days < 1) {
    return "<1d";
  }
  if (days === 1) {
    return "1d";
  }
  if (days < 30) {
    return `${days}d`;
  }
  if (days < 365) {
    return `${Math.round(days / 30)}mo`;
  }
  return `${(days / 365).toFixed(1)}y`;
}

export function formatIntervalMs(ms: number): string {
  if (ms <= 0) {
    return "<1m";
  }

  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) {
    return `${Math.max(1, minutes)}m`;
  }

  const hours = Math.round(ms / 3_600_000);
  if (hours < 24) {
    return `${hours}h`;
  }

  return formatInterval(Math.round(ms / daysToMs(1)));
}

export function previewIntervals(card: SRSCard): Record<Rating, string> {
  const now = Date.now();
  return {
    1: formatIntervalMs(reviewCard(card, 1, now).due - now),
    2: formatIntervalMs(reviewCard(card, 2, now).due - now),
    3: formatIntervalMs(reviewCard(card, 3, now).due - now),
    4: formatIntervalMs(reviewCard(card, 4, now).due - now),
  };
}
