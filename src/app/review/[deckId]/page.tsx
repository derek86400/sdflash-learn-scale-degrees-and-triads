import { ReviewSession } from "@/components/flashcard/ReviewSession";

const DECK_IDS = ["triads", "scale-degrees", "main"] as const;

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
