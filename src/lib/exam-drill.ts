import { examTopics, type ExamLessonQuestion } from "./exam-lessons";
import { samples, type Localized, type TrackId } from "./exams";

type DemoSample = typeof samples[number];
export type DrillQuestion = { topicTitle: Localized } & (
  | { kind: "lesson"; topicId: string; question: ExamLessonQuestion }
  | { kind: "sample"; topicId: string; question: DemoSample }
);

export function drillQuestions(track: TrackId, topicId = ""): DrillQuestion[] {
  return examTopics[track].filter(topic => !topicId || topic.id === topicId).flatMap(topic => [
    ...topic.practice.map(question => ({ kind: "lesson" as const, topicId: topic.id, topicTitle: topic.title, question })),
    ...samples.filter(sample => sample.track === track && sample.skill === topic.id)
      .map(question => ({ kind: "sample" as const, topicId: topic.id, topicTitle: topic.title, question })),
  ]);
}

export function shuffleDrill<T extends DrillQuestion>(
  questions: readonly T[], previousId?: string, random = Math.random,
): T[] {
  const shuffled = [...questions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  // A new round should not start with the question that just ended the previous one.
  if (shuffled.length > 1 && shuffled[0].question.id === previousId) {
    const j = 1 + Math.floor(random() * (shuffled.length - 1));
    [shuffled[0], shuffled[j]] = [shuffled[j], shuffled[0]];
  }
  return shuffled;
}
