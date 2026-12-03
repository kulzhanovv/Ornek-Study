"use client";

import type { CSSProperties } from "react";
import { useProgress } from "@/lib/progress";
import { playSound } from "@/lib/sounds";
import { useExamText } from "./exam-locale";

export function SoundSettings() {
  const { progress, setSound } = useProgress();
  const { t } = useExamText();
  const volume = Math.round(progress.soundVolume * 100) + "%";
  return (
    <section className="exam-panel">
      <h2>{t("sounds")}</h2>
      <p>{t("soundHelp")}</p>
      <label className="sound-toggle">
        <input type="checkbox" checked={progress.soundEnabled} onChange={e => setSound(e.target.checked, progress.soundVolume)} />
        {t("enableSounds")}
      </label>
      <label>
        {t("volume")} {volume}
        <input className="sound-volume-range" aria-label={t("volume")} aria-valuetext={volume}
          style={{ "--volume-fill": volume } as CSSProperties} type="range" min="0" max="1" step="0.05" value={progress.soundVolume}
          onChange={e => setSound(progress.soundEnabled, Number(e.target.value))} />
      </label>
      <button className="button secondary" disabled={!progress.soundEnabled}
        onClick={() => playSound("correct", true, progress.soundVolume)}>{t("testSound")}</button>
    </section>
  );
}
