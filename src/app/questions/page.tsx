import { ExamDrillPage } from "@/components/exam-drill";
import { isTrackId } from "@/lib/exams";

export default async function Page({ searchParams }: PageProps<"/questions">) {
  const { track } = await searchParams;
  const selectedTrack = isTrackId(track) ? track : undefined;
  return <ExamDrillPage key={selectedTrack ?? "default"} initialTrack={selectedTrack} />;
}
