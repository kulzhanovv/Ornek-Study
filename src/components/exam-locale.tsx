"use client";

import { createContext, useContext } from "react";
import { ChevronDown } from "lucide-react";
import { examText, type ExamTextKey } from "@/lib/exam-text";
import { examTracks, localize, type Locale, type TrackId } from "@/lib/exams";
import { useProgress } from "@/lib/progress";

export const languageNames: Record<Locale, string> = {
  ru: "Русский",
  kk: "Қазақша",
  en: "English",
};
const languageShort: Record<Locale, string> = { ru: "RU", kk: "ҚАЗ", en: "EN" };

export const AccountLocale = createContext<Locale | null>(null);

export function useExamText() {
  const { progress } = useProgress();
  const locale = useContext(AccountLocale) ?? progress.workspaceLocale;
  return {
    locale,
    t: (key: ExamTextKey) => localize(examText[key], locale),
    trackName: (track: TrackId) => localize(examTracks[track].name, locale),
  };
}

export function LocaleControl() {
  const { setWorkspaceLocale } = useProgress();
  const { locale, t } = useExamText();
  return (
    <label className="locale-control">
      <span aria-hidden="true">{languageShort[locale]}<ChevronDown size={12} /></span>
      <select aria-label={t("language")} value={locale} onChange={event => setWorkspaceLocale(event.target.value as Locale)}>
        {(Object.keys(languageNames) as Locale[]).map(id => (
          <option lang={id} value={id} key={id}>{languageNames[id]}</option>
        ))}
      </select>
    </label>
  );
}
