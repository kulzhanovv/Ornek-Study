"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DemoPage } from "@/components/exam-foundation";
import { isTrackId } from "@/lib/exams";

export default function Page() {
  return <Suspense><QueryPage /></Suspense>;
}

function QueryPage() {
  const params = useSearchParams();
  const track = params.get("track");
  const review = params.get("review");
  const question = params.get("question");
  const requested = isTrackId(track) ? track : undefined;
  const questionId = typeof question === "string" ? question : undefined;
  return <DemoPage key={JSON.stringify([requested, review, questionId])} requested={requested} review={review === "1"} questionId={questionId} />;
}
