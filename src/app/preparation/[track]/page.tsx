import { notFound } from "next/navigation";
import { ExamTrackPage } from "@/components/exam-foundation";
import { isTrackId, trackIds } from "@/lib/exams";

export function generateStaticParams() {
  return trackIds.map(track => ({ track }));
}

export default async function Page({ params }: PageProps<"/preparation/[track]">) {
  const { track } = await params;
  if (!isTrackId(track)) notFound();
  return <ExamTrackPage track={track} />;
}
