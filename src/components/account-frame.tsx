"use client";
import { useEffect, useRef, type ReactNode } from "react";
import type { Locale } from "@/lib/exams";
import type { Theme } from "@/lib/progress";
import { AccountLocale } from "./exam-locale";
import { useAccount } from "./account-boundary";

export function AccountFrame({ parentOrigin, locale, theme, children }: {
  parentOrigin: string;
  locale: Locale;
  theme: Theme;
  children: ReactNode;
}) {
  const user = useAccount();
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.parent === window || !wrapper.current) return;
    const content = wrapper.current;
    const tellSize = () => {
      window.parent.postMessage({ type: "ornek:account-height", height: Math.ceil(content.getBoundingClientRect().height) }, parentOrigin);
    };
    const observer = new ResizeObserver(tellSize);
    observer.observe(content);
    tellSize();
    return () => observer.disconnect();
  }, [parentOrigin]);

  useEffect(() => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "ornek:account-session" }, parentOrigin);
    }
  }, [parentOrigin, user?.id]);

  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.lang = locale;
      document.documentElement.dataset.theme = theme === "system" ? query.matches ? "dark" : "light" : theme;
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [locale, theme]);

  return <AccountLocale.Provider value={locale}><div ref={wrapper} className="account-frame-content">{children}</div></AccountLocale.Provider>;
}
