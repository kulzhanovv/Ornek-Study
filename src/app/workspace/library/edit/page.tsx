"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SavedProblemEditor } from "@/components/workspace/library";

export default function Page() {
  return <Suspense><Editor /></Suspense>;
}

function Editor() {
  const id = useSearchParams().get("id");
  return id ? <SavedProblemEditor key={id} id={id} /> : null;
}
