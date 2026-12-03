"use client";
import { Award, Check, Maximize2, Minimize2 } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { achievements, weeklyReport } from "@/lib/learning";
import { todayKey } from "@/lib/dates";
import { useExamText } from "./exam-locale";

export function FocusToggle() {
  const { progress, setFocusMode } = useProgress();
  const { t } = useExamText();
  return (
    <button
      className="button secondary focus-toggle"
      aria-pressed={progress.focusMode}
      onClick={() => setFocusMode(!progress.focusMode)}
    >
      {progress.focusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}{" "}
      {t(progress.focusMode ? "examReadExitFocus" : "examReadFocus")}
    </button>
  );
}
export function LearningFeedback() {
  const { progress } = useProgress();
  const week = weeklyReport(progress, todayKey());
  return (
    <section className="card learning-feedback">
      <div className="section-title">
        <h2>Твоя неделя в математике</h2>
        <span className="pill">Последние 7 дней</span>
      </div>
      <p className="weekly-summary">
        {week.attempts || week.lessons
          ? `За неделю: ${week.lessons} изученных уроков, ${week.solved} задач с верным ответом и ${week.days} дней с учёбой. Каждое возвращение к теме помогает понимать её лучше.`
          : "Здесь появится твой недельный отчёт. Начни с одного урока или задачи — удобный ритм найдётся постепенно."}
      </p>
      <div className="achievements">
        {achievements(progress).map((a) => (
          <div
            key={a.title}
            className={`achievement ${a.earned ? "earned" : ""}`}
          >
            <span>
              {a.earned ? (
                <Award size={22} />
              ) : (
                <Award size={22} strokeWidth={1.3} />
              )}
            </span>
            <div>
              <strong>
                {a.title}
                {a.earned && <Check size={14} />}
              </strong>
              <p>{a.text}</p>
              <small>{a.earned ? "Получено" : "Впереди"}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
