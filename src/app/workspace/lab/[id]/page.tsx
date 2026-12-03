import { GraphPage } from "@/components/graph";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <GraphPage key={id} experimentId={id} workspaceMode />;
}
