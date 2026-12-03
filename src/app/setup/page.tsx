"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SetupPage } from "@/components/exam-foundation";
import { isTrackId } from "@/lib/exams";

export default function Page() {
  return <Suspense><QueryPage /></Suspense>;
}

function QueryPage() {
  const params = useSearchParams();
  const track = params.get("track");
  const requested = isTrackId(track) ? track : undefined;
  return <SetupPage key={requested} requested={requested} />;
}
