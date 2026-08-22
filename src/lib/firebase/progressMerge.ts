import type { AppSettings } from "@/store/deckStore";
import type { SRSCard } from "@/lib/srsEngine";

export interface UserProgressDocument {
  cards: Record<string, SRSCard>;
  settings: AppSettings;
  updatedAt: number;
}

export function getProgressTimestamp(cards: Record<string, SRSCard>): number {
  const timestamps = Object.values(cards).map((card) => card.updatedAt);
  return timestamps.length > 0 ? Math.max(...timestamps) : 0;
}

function pickNewerCard(a: SRSCard | undefined, b: SRSCard | undefined): SRSCard {
  if (!a) return b as SRSCard;
  if (!b) return a;
  return a.updatedAt >= b.updatedAt ? a : b;
}

function pickNewerSettings(a: AppSettings, b: AppSettings): AppSettings {
  return (a.updatedAt ?? 0) >= (b.updatedAt ?? 0) ? a : b;
}

/** Merge local + remote progress card-by-card so signing in never drops reviews. */
export function mergeProgressDocuments(
  local: UserProgressDocument,
  remote: UserProgressDocument
): UserProgressDocument {
  const cardIds = new Set([
    ...Object.keys(local.cards),
    ...Object.keys(remote.cards),
  ]);

  const cards: Record<string, SRSCard> = {};
  for (const id of cardIds) {
    cards[id] = pickNewerCard(local.cards[id], remote.cards[id]);
  }

  const settings = pickNewerSettings(local.settings, remote.settings);
  const updatedAt = Math.max(
    local.updatedAt,
    remote.updatedAt,
    getProgressTimestamp(cards),
    settings.updatedAt ?? 0
  );

  return { cards, settings, updatedAt };
}
