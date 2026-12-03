import type { ExplanationLevel } from "./content-types";
import type { ExamTopic } from "./exam-lessons";

export type ExamReaderStep = "idea" | "basics" | "theory" | "example" | "deeper" | "mistake" | "practice" | "check" | "summary";
type ReadingStatus = { firstPractice: number; firstCheck: number; answered: number; complete: boolean };

export function examReaderSteps(level: ExplanationLevel): ExamReaderStep[] {
  const steps: ExamReaderStep[] = ["idea"];
  if (level === "foundations") steps.push("basics");
  steps.push("theory", "example");
  if (level === "advanced") steps.push("deeper");
  steps.push("mistake", "practice", "check", "summary");
  return steps;
}

export function examReadingPosition(lesson: ExamTopic, steps: ExamReaderStep[], status: ReadingStatus, saved?: string) {
  const [phase, questionId] = saved?.split(":") ?? [];
  const restored = steps.find(step => step === phase);
  if (restored === "practice" || (restored === "check" && status.firstPractice < 0)) {
    const question = lesson[restored].findIndex(item => item.id === questionId);
    if (question >= 0) return { step: restored, question };
  } else if (restored && restored !== "check" && (restored !== "summary" || status.complete)) {
    return { step: restored, question: 0 };
  }
  if (phase === "basics") return { step: "theory" as const, question: 0 };
  if (phase === "deeper") return { step: "example" as const, question: 0 };
  if (status.complete) return { step: "summary" as const, question: 0 };
  if (status.firstPractice < 0) return { step: "check" as const, question: status.firstCheck };
  if (status.answered) return { step: "practice" as const, question: status.firstPractice };
  return { step: "idea" as const, question: 0 };
}
