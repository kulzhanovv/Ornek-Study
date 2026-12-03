import { Suspense } from "react";
import { WorkspaceHome } from "@/components/workspace/home";
export default function Page() {
  return (
    <Suspense>
      <WorkspaceHome />
    </Suspense>
  );
}
