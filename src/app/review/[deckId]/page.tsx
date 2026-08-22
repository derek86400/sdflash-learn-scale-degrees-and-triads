import { ReviewSession } from "@/components/flashcard/ReviewSession";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  return <ReviewSession deckId={deckId} />;
}
