"use client";
import { useEffect, useRef, useState } from "react";
import { localize, type Localized } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { accountsOrigin } from "@/lib/published-site";
import { GuestProgressActions } from "./account";
import { hostedSessionEvent, useAccount, useHostedAccountStatus } from "./account-boundary";
import { useExamText } from "./exam-locale";

const text = {
  title: ["Учебный аккаунт", "Оқу аккаунты", "Study account"],
  unavailable: ["Сервер аккаунтов сейчас недоступен. Заниматься без аккаунта можно и дальше.", "Аккаунт сервері қазір қолжетімсіз. Аккаунтсыз сабақ оқуды жалғастыра аласың.", "The account server is unavailable. You can keep studying as a guest."],
  blocked: ["Браузер не смог открыть форму входа. Обнови страницу или попробуй актуальный браузер.", "Браузер кіру үлгісін аша алмады. Бетті жаңарт немесе жаңартылған браузерді қолдан.", "The sign-in form could not open. Reload the page or try an up-to-date browser."],
} as const satisfies Record<string, Localized>;

export function HostedAccountPage() {
  const { t, locale } = useExamText();
  const { progress } = useProgress();
  const account = useAccount();
  const status = useHostedAccountStatus();
  const iframe = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const [height, setHeight] = useState(540);
  const [frameError, setFrameError] = useState(false);

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== accountsOrigin || !iframe.current || event.source !== iframe.current.contentWindow || !event.data) return;
      if (event.data.type === "ornek:account-session") window.dispatchEvent(new Event(hostedSessionEvent));
      if (event.data.type === "ornek:account-height" && Number.isFinite(event.data.height)) {
        ready.current = true;
        setFrameError(false);
        setHeight(Math.min(1400, Math.max(240, event.data.height)));
      }
    }
    window.addEventListener("message", receive);
    const timeout = window.setTimeout(() => { if (!ready.current) setFrameError(true); }, 8500);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
    };
  }, []);

  return (
    <div className="exam-page">
      <header className="exam-heading"><h1>{t("account")}</h1></header>
      {status === "unavailable" && <p role="status">{localize(text.unavailable, locale)}</p>}
      {frameError && <p role="status">{localize(text.blocked, locale)}</p>}
      <iframe ref={iframe} className="hosted-account-frame"
        src={accountsOrigin + "/account?locale=" + locale + "&theme=" + progress.theme}
        title={localize(text.title, locale)} height={height}
        sandbox="allow-forms allow-scripts allow-same-origin allow-downloads"
        referrerPolicy="strict-origin-when-cross-origin" />
      {account && <GuestProgressActions />}
    </div>
  );
}
