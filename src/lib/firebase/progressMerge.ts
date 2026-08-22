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

export function mergeProgressDocuments(
  local: UserProgressDocument,
  remote: UserProgressDocument
): { winner: "local" | "remote"; document: UserProgressDocument } {
  const localStamp = Math.max(local.updatedAt, getProgressTimestamp(local.cards));
  const remoteStamp = Math.max(remote.updatedAt, getProgressTimestamp(remote.cards));

  if (remoteStamp >= localStamp) {
    return { winner: "remote", document: remote };
  }

  return { winner: "local", document: local };
}
