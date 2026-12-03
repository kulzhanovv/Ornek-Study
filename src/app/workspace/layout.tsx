import { WorkspaceChrome } from "@/components/workspace/shared";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <WorkspaceChrome>{children}</WorkspaceChrome>;
}
