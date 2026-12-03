import { SavedProblemEditor } from "@/components/workspace/library";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SavedProblemEditor key={id} id={id} />;
}
