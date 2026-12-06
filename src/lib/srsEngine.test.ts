import { describe, expect, it } from "vitest";
import {
  createSRSCard,
  getNextCard,
  getReviewStats,
  isDue,
  previewIntervals,
  reviewCard,
} from "./srsEngine";

describe("srsEngine", () => {
  const now = Date.UTC(2026, 0, 1, 12, 0, 0);

  it("creates a new card due immediately", () => {
    const card = createSRSCard("1", "deck", "content", now);
    expect(card.state).toBe("new");
    expect(isDue(card, now)).toBe(true);
  });

  it("moves new card through learning to review on good ratings", () => {
    let card = createSRSCard("1", "deck", "content", now);
    card = reviewCard(card, 3, now);
    expect(card.state).toBe("learning");

    card = reviewCard(card, 3, now + 60_000);
    expect(card.state).toBe("learning");

    card = reviewCard(card, 3, now + 600_000);
    expect(card.state).toBe("review");
    expect(card.interval).toBeGreaterThan(0);
  });

  it("again sends review card to relearning", () => {
    let card = createSRSCard("1", "deck", "content", now);
    card = reviewCard(card, 4, now);
    card = reviewCard(card, 1, now + 1);
    expect(card.state).toBe("relearning");
    expect(card.lapses).toBe(1);
  });

  it("computes deck stats", () => {
    const cards = [
      createSRSCard("1", "deck", "a", now),
      reviewCard(createSRSCard("2", "deck", "b", now), 4, now),
    ];
    const stats = getReviewStats(cards, now);
    expect(stats.total).toBe(2);
    expect(stats.new).toBe(1);
    expect(stats.due).toBe(1);
    expect(stats.review).toBe(0);
  });

  it("selects due cards first", () => {
    const due = createSRSCard("1", "deck", "a", now);
    const future = reviewCard(createSRSCard("2", "deck", "b", now), 4, now);
    const next = getNextCard([future, due], now);
    expect(next?.id).toBe("1");
  });

  it("does not serve cards that are not due yet", () => {
    const future = reviewCard(createSRSCard("2", "deck", "b", now), 4, now);
    expect(getNextCard([future], now)).toBeNull();
  });

  it("waits for learning steps instead of repeating immediately", () => {
    let card = createSRSCard("1", "deck", "a", now);
    card = reviewCard(card, 3, now);
    expect(card.state).toBe("learning");
    expect(getNextCard([card], now, 20, card.id)).toBeNull();
    expect(getNextCard([card], now + 60_000)?.id).toBe("1");
  });

  it("previews learning intervals in minutes", () => {
    const card = createSRSCard("1", "deck", "a", now);
    const previews = previewIntervals(card);
    expect(previews[1]).toBe("1m");
    expect(previews[3]).toBe("1m");
    expect(previews[4]).toBe("4d");
  });

  it("caps new cards by the daily limit", () => {
    const cards = Array.from({ length: 5 }, (_, index) =>
      createSRSCard(String(index), "deck", String(index), now + index)
    );
    expect(getNextCard(cards, now, 2)?.id).toBe("0");
    expect(getReviewStats(cards, now, 2).new).toBe(2);
    expect(getReviewStats(cards, now, 2).due).toBe(2);
  });
});
