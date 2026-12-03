import { Suspense } from "react";
import { LearnPage } from "@/components/study";
export default function Page() {
  return (
    <Suspense fallback={<p>Загрузка уроков…</p>}>
      <LearnPage />
    </Suspense>
  );
}
