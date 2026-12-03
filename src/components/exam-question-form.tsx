"use client";

import { useId, useState, type FormEvent } from "react";
import { sampleResult } from "@/lib/exams";
import { useExamText } from "./exam-locale";

export function ExamQuestionForm({ question, onAnswer }: {
  question: { answer: number; options?: readonly string[] };
  onAnswer: (answer: string, correct: boolean) => void;
}) {
  const { t } = useExamText();
  const helpId = useId();
  const [answer, setAnswer] = useState("");
  const [invalid, setInvalid] = useState(false);

  function edit(value: string) {
    setAnswer(value);
    setInvalid(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitted = answer.trim();
    const result = sampleResult(question, submitted);
    if (result === null) setInvalid(true);
    else onAnswer(submitted, result);
  }

  return (
    <form className="exam-answer-form" noValidate onSubmit={submit}>
      {question.options ? (
        <fieldset className="exam-options">
          <legend>{t("answer")}</legend>
          {question.options.map(option => <label key={option}>
            <input name={helpId} type="radio" checked={answer === option} onChange={() => edit(option)} />{option}
          </label>)}
        </fieldset>
      ) : (
        <label className="exam-number-answer">{t("answer")}
          <input value={answer} onChange={event => edit(event.target.value)} maxLength={128}
            autoComplete="off" aria-invalid={invalid || undefined} aria-describedby={helpId} />
          <small id={helpId}>{t("numberHelp")}</small>
        </label>
      )}
      {invalid && <p role="alert" className="exam-error">{t(question.options ? "chooseAnswer" : "numberHelp")}</p>}
      <button className="button" type="submit">{t("check")}</button>
    </form>
  );
}
