import { NoteEditor } from "@/components/workspace/notebook";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <NoteEditor key={id} id={id} />;
}
