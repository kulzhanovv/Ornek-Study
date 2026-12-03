import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./redesign.css";
import "./workspace.css";
import "./exam.css";
import "./scratchpad.css";
import { AccountBoundary } from "@/components/account-boundary";
import { Shell } from "@/components/shell";
import { studySiteOrigin } from "@/lib/published-site";

export const metadata: Metadata = {
  title: {
    default: "Ornek Study — пространство для математики",
    template: "%s · Ornek Study",
  },
  description:
    "Изучай математику, решай задачи и планируй занятия. Уроки 10–11 класса и олимпиадная подготовка.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <AccountBoundary>
          <Shell compactAccount={Boolean(studySiteOrigin)}>{children}</Shell>
        </AccountBoundary>
      </body>
    </html>
  );
}
