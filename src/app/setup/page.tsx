import { SetupPage } from "@/components/exam-foundation";
import { isTrackId } from "@/lib/exams";

export default async function Page({ searchParams }: PageProps<"/setup">) {
  const { track } = await searchParams;
  const requested = isTrackId(track) ? track : undefined;
  return <SetupPage key={requested} requested={requested} />;
}
