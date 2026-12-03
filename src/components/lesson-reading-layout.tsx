"use client";

import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

type ReaderStep = { id: string; title: string; disabled?: boolean };

export function LessonReadingLayout({ steps, index, onStep, outlineLabel, progressLabel, progressText,
  note, backLabel = "Назад", onBack, next, outlineLink, children }: {
  steps: ReaderStep[];
  index: number;
  onStep: (index: number) => void;
  outlineLabel: string;
  progressLabel: string;
  progressText: string;
  note: string;
  backLabel?: string;
  onBack?: () => void;
  next: ReactNode;
  outlineLink?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className="reader-progress">
        <div><span>{progressText}</span><small>{note}</small></div>
        <div className="reader-progress-track" role="progressbar" aria-label={progressLabel}
          aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={index + 1}>
          <span style={{ transform: `scaleX(${(index + 1) / steps.length})` }} />
        </div>
      </div>
      <div className="reader-layout">
        <nav className="reader-outline" aria-label={outlineLabel}>
          <p className="eyebrow">{outlineLabel}</p>
          {steps.map((step, i) => (
            <button type="button" key={step.id} className={i === index ? "active" : ""}
              aria-current={i === index ? "step" : undefined} disabled={step.disabled}
              onClick={() => onStep(i)}>
              <span aria-hidden="true">{i + 1}</span>{step.title}
            </button>
          ))}
          {outlineLink}
        </nav>
        <div className="reader-content">
          {children}
          <div className="reader-navigation">
            <button className="button secondary" type="button" disabled={index === 0 && !onBack}
              onClick={onBack ?? (() => onStep(index - 1))}>
              <ArrowLeft size={16} aria-hidden="true" />{backLabel}
            </button>
            <span aria-hidden="true">{index + 1} / {steps.length}</span>
            {next}
          </div>
        </div>
      </div>
    </>
  );
}
