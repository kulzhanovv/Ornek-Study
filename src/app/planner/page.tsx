import { Suspense } from "react";
import { PlannerPage } from "@/components/planner";
export default function Page() {
  return (
    <Suspense fallback={<p>Загрузка плана…</p>}>
      <PlannerPage />
    </Suspense>
  );
}
