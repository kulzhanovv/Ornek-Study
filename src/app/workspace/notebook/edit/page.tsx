"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { NoteEditor } from "@/components/workspace/notebook";

export default function Page() {
  return <Suspense><Editor /></Suspense>;
}

function Editor() {
  const id = useSearchParams().get("id");
  return id ? <NoteEditor key={id} id={id} /> : null;
}
