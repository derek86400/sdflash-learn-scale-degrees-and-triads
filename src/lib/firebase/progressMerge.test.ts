import { describe, expect, it } from "vitest";
import {
  mergeProgressDocuments,
  type UserProgressDocument,
} from "./progressMerge";
import { createSRSCard } from "@/lib/srsEngine";

function doc(
  cards: UserProgressDocument["cards"],
  updatedAt: number
): UserProgressDocument {
  return {
    cards,
    settings: { reviewMode: "selfGrade", dailyNewLimit: 20, updatedAt },
    updatedAt,
  };
}

describe("mergeProgressDocuments", () => {
  it("keeps the newer version of each card", () => {
    const older = createSRSCard("a", "main", "a", 1000);
    const newer = {
      ...createSRSCard("a", "main", "a", 2000),
      interval: 4,
      state: "review" as const,
      updatedAt: 2000,
    };
    const other = createSRSCard("b", "main", "b", 1500);

    const merged = mergeProgressDocuments(
      doc({ a: older, b: other }, 1500),
      doc({ a: newer }, 2000)
    );

    expect(merged.cards.a?.interval).toBe(4);
    expect(merged.cards.b?.id).toBe("b");
    expect(merged.updatedAt).toBeGreaterThanOrEqual(2000);
  });

  it("uploads local-only progress when remote is empty via merge with empty remote", () => {
    const localCard = {
      ...createSRSCard("c", "main", "c", 3000),
      updatedAt: 3000,
    };
    const local = doc({ c: localCard }, 3000);
    const remote = doc({}, 0);

    const merged = mergeProgressDocuments(local, remote);
    expect(merged.cards.c?.id).toBe("c");
  });
});
