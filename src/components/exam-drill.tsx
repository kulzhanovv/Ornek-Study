"use client";

import { useRef, useState, type FormEvent, type Ref } from "react";
import { ArrowLeft, ArrowRight, Shuffle } from "lucide-react";
import { isCorrectAnswer } from "@/lib/answers";
import { drillQuestions, shuffleDrill, type DrillQuestion } from "@/lib/exam-drill";
import { examTopics } from "@/lib/exam-lessons";
import { localize, trackIds, type Locale, type TrackId } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { playSound } from "@/lib/sounds";
import { useExamText } from "./exam-locale";
import { ExamQuestionForm } from "./exam-question-form";
import { ExplanationSteps, Formula } from "./explanations";
import { PracticeScratchpad } from "./practice-scratchpad";

type Session = { order: DrillQuestion[]; index: number; number: number; correct: number };

export function ExamDrillPage({ initialTrack = "sat-math" }: { initialTrack?: TrackId }) {
  const { locale, t, trackName } = useExamText();
  const { progress } = useProgress();
  const [track, setTrack] = useState(initialTrack);
  const [topic, setTopic] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const topics = examTopics[track];
  const pool = drillQuestions(track, topic);

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pool.length) return;
    setSession({ order: shuffleDrill(pool), index: 0, number: 1, correct: 0 });
    requestAnimationFrame(() => questionHeading.current?.focus());
  }

  function advance() {
    if (!session) return;
    const next = session.index + 1;
    const newRound = next >= session.order.length;
    setSession({
      ...session,
      order: newRound ? shuffleDrill(pool, session.order[session.index].question.id) : session.order,
      index: newRound ? 0 : next,
      number: session.number + 1,
    });
    requestAnimationFrame(() => questionHeading.current?.focus());
  }

  const item = session?.order[session.index];
  const language = track === "sat-math" ? "en" : progress.examPreparation.goals[track]?.language ?? (locale === "kk" ? "kk" : "ru");

  return (
    <div className="exam-page">
      <header className="exam-heading">
        <h1>{t("drillQuestions")}</h1>
        {!session && <p>{t("drillIntro")}</p>}
      </header>
      {session && item ? <>
        <div className="exam-horizontal exam-drill-bar">
          <button className="button secondary" type="button" onClick={() => {
            setSession(null);
            requestAnimationFrame(() => startButton.current?.focus());
          }}><ArrowLeft size={16} aria-hidden="true" />{t("drillChange")}</button>
          <span className="exam-muted">{t("drillSession")} · {session.correct}</span>
        </div>
        <DrillItem key={session.number} item={item} number={session.number} heading={questionHeading}
          context={trackName(track) + " · " + localize(item.topicTitle, locale)}
          language={language} onNext={advance}
          onCorrect={() => setSession(current => current && { ...current, correct: current.correct + 1 })} />
      </> : (
        <form className="exam-panel exam-form exam-drill-setup" onSubmit={start}>
          <fieldset className="track-choices">
            <legend>{t("choose")}</legend>
            <div className="track-options">
              {trackIds.map(id => <label className="track-option" key={id}>
                <input type="radio" name="drill-track" value={id} checked={track === id} onChange={() => {
                  setTrack(id);
                  setTopic("");
                }} />
                <span>{trackName(id)}</span>
              </label>)}
            </div>
          </fieldset>
          <label>{t("drillTopic")}
            <select value={topic} onChange={event => setTopic(event.target.value)}>
              <option value="">{t("drillMixed")}</option>
              {topics.map(entry => <option key={entry.id} value={entry.id}>{localize(entry.title, locale)}</option>)}
            </select>
          </label>
          <p>{pool.length ? t("drillPool") + " · " + pool.length : t("drillEmpty")}</p>
          <button className="button" ref={startButton} type="submit" disabled={!pool.length}>
            <Shuffle size={16} aria-hidden="true" />{t("drillStart")}
          </button>
          <p className="exam-muted">{t("drillRepeat")}</p>
        </form>
      )}
    </div>
  );
}

function DrillItem({ item, number, heading, context, language, onNext, onCorrect }: {
  item: DrillQuestion;
  number: number;
  heading: Ref<HTMLHeadingElement>;
  context: string;
  language: Locale;
  onNext: () => void;
  onCorrect: () => void;
}) {
  const { progress } = useProgress();
  const { locale, t } = useExamText();
  const [result, setResult] = useState<{ answer: string; correct: boolean } | null>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const { question } = item;
  const prompt = item.kind === "sample" ? item.question.prompt[language] : localize(item.question.prompt, language);
  const mistake = item.kind === "lesson" ? item.question.mistake : undefined;

  return (
    <section className="exam-panel exam-demo exam-drill-item">
      <p className="exam-kicker">{t("question")} {number} · {context}</p>
      <h2 lang={language} ref={heading} tabIndex={-1}>{prompt}</h2>
      {question.formula && <div className="exam-formula"><Formula value={question.formula} /></div>}
      {!result?.correct && <ExamQuestionForm question={question} previousAnswer={result?.answer} onAnswer={(answer, correct) => {
        setResult({ answer, correct });
        if (correct) {
          onCorrect();
          requestAnimationFrame(() => feedback.current?.focus());
        }
        playSound(correct ? "correct" : "incorrect", progress.soundEnabled, progress.soundVolume);
      }} />}
      {result && (
        <div className="exam-feedback" data-correct={result.correct}>
          <p ref={feedback} tabIndex={-1} role="status">
            <strong>{t(result.correct ? "correct" : "incorrect")}</strong> · {t("answer")} <bdi>{result.answer}</bdi>
          </p>
          {!result.correct && mistake && isCorrectAnswer(result.answer, mistake.answer) && <p>{localize(mistake.note, locale)}</p>}
          {!result.correct && <p>{t("drillTryAgain")}</p>}
          <details className="exam-disclosure">
            <summary>{t("drillShowSolution")}</summary>
            {item.kind === "sample" ? <p>{localize(item.question.worked, locale)}</p> :
              <ExplanationSteps steps={item.question.steps.map(step => ({ ...step, text: localize(step.text, locale) }))} />}
          </details>
        </div>
      )}
      {!result?.correct && question.hint && <details className="exam-disclosure exam-hint">
        <summary>{t("hint")}</summary>
        <p>{localize(question.hint, locale)}</p>
      </details>}
      <PracticeScratchpad questionId={"exam:" + question.id} />
      <button className={result ? "button" : "button secondary"} type="button" onClick={onNext}>
        {t(result ? "another" : "drillSkip")}<ArrowRight size={16} aria-hidden="true" />
      </button>
    </section>
  );
}
