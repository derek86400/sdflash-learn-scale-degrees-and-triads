import { ReviewSession } from "@/components/flashcard/ReviewSession";

const DECK_IDS = [
  "triads",
  "chords-in-keys",
  "scale-degrees",
  "key-signatures",
  "mode-formulas",
  "ledger-lines",
  "main",
] as const;

export function generateStaticParams() {
  return DECK_IDS.map((deckId) => ({ deckId }));
}

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  return <ReviewSession deckId={deckId} />;
}
