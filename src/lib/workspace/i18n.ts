"use client";
import { parseDate } from "../dates";
import { useProgress } from "../progress";
import { messages, type MessageKey } from "./messages";
export function useWorkspaceText() {
  const { progress, setWorkspaceLocale } = useProgress();
  const locale = progress.workspaceLocale,
    index = { ru: 0, kk: 1, en: 2 }[locale];
  const t = (key: MessageKey) => messages[key][index];
  const date = (value?: string) => {
    if (!value) return t("unknownDate");
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? parseDate(value)
      : new Date(value);
    if (locale === "kk") {
      const months = [
        "қаңтар",
        "ақпан",
        "наурыз",
        "сәуір",
        "мамыр",
        "маусым",
        "шілде",
        "тамыз",
        "қыркүйек",
        "қазан",
        "қараша",
        "желтоқсан",
      ];
      return String(parsed.getDate()) + " " + months[parsed.getMonth()];
    }
    return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", {
      day: "numeric",
      month: "short",
    }).format(parsed);
  };
  return { t, date, locale, setLocale: setWorkspaceLocale };
}
