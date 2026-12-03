import { notFound } from "next/navigation";
import { LessonDetail } from "@/components/study";
import { lessons } from "@/lib/content";
export function generateStaticParams() {
  return lessons.map(({ id }) => ({ id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!lessons.some((lesson) => lesson.id === id)) notFound();
  return <LessonDetail id={id} />;
}
