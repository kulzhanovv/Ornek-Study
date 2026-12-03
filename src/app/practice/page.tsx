import { Suspense } from "react";
import { PracticePage } from "@/components/study";
export default function Page() {
  return (
    <Suspense fallback={<p>Загрузка задач…</p>}>
      <PracticePage />
    </Suspense>
  );
}
