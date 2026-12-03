import { DemoPage } from "@/components/exam-foundation";
import { isTrackId } from "@/lib/exams";

export default async function Page({ searchParams }: PageProps<"/demo">) {
  const { track, review, question } = await searchParams;
  const requested = isTrackId(track) ? track : undefined;
  const questionId = typeof question === "string" ? question : undefined;
  return <DemoPage key={JSON.stringify([requested, review, questionId])} requested={requested} review={review === "1"} questionId={questionId} />;
}
