import { describe, expect, it } from "vitest";
import { createSRSCard, reviewCard } from "@/lib/srsEngine";
import { mergeStoredCards, srsCardId } from "@/store/deckStore";

describe("per-deck SRS cards", () => {
  it("uses a separate card id for each deck", () => {
    expect(srsCardId("triads", "triad:C:Major")).toBe("triads::triad:C:Major");
    expect(srsCardId("main", "triad:C:Major")).toBe("main::triad:C:Major");
  });

  it("clones legacy shared progress onto each deck, then keeps them independent", () => {
    const now = Date.UTC(2026, 8, 20, 12, 0, 0);
    const legacy = reviewCard(
      createSRSCard("triad:C:Major", "main", "triad:C:Major", now),
      4,
      now
    );

    const merged = mergeStoredCards({ "triad:C:Major": legacy });
    const triadsId = srsCardId("triads", "triad:C:Major");
    const mainId = srsCardId("main", "triad:C:Major");

    expect(merged[triadsId]?.state).toBe("review");
    expect(merged[mainId]?.state).toBe("review");
    expect(merged[triadsId]?.id).toBe(triadsId);
    expect(merged[mainId]?.id).toBe(mainId);
    expect(merged[triadsId]?.deckId).toBe("triads");
    expect(merged[mainId]?.deckId).toBe("main");
  });

  it("does not let one deck's saved progress overwrite another prefixed deck", () => {
    const now = Date.UTC(2026, 8, 20, 12, 0, 0);
    const triadsId = srsCardId("triads", "triad:C:Major");
    const mainId = srsCardId("main", "triad:C:Major");
    const reviewed = reviewCard(createSRSCard(triadsId, "triads", "triad:C:Major", now), 4, now);
    const fresh = createSRSCard(mainId, "main", "triad:C:Major", now);

    const merged = mergeStoredCards({
      [triadsId]: reviewed,
      [mainId]: fresh,
    });

    expect(merged[triadsId]?.state).toBe("review");
    expect(merged[mainId]?.state).toBe("new");
  });

  it("keeps seventh-chord progress when those cards move to the 7ths exercise", () => {
    const now = Date.UTC(2026, 8, 20, 12, 0, 0);
    const oldId = srsCardId("triads", "triad:C:Major7");
    const reviewed = reviewCard(
      createSRSCard(oldId, "triads", "triad:C:Major7", now),
      4,
      now
    );

    const merged = mergeStoredCards({ [oldId]: reviewed });
    const seventhsId = srsCardId("sevenths", "triad:C:Major7");

    expect(merged[seventhsId]?.state).toBe("review");
    expect(merged[seventhsId]?.deckId).toBe("sevenths");
    expect(merged[oldId]).toBeUndefined();
  });
});
