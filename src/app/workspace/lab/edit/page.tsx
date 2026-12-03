"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GraphPage } from "@/components/graph";

export default function Page() {
  return <Suspense><Editor /></Suspense>;
}

function Editor() {
  const id = useSearchParams().get("id");
  return id ? <GraphPage key={id} experimentId={id} workspaceMode /> : null;
}
