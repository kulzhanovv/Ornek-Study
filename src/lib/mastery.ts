import type { Attempt, Progress } from "./progress-data";
import type { SavedProblem } from "./workspace/data";
import { addDays } from "./dates";

export function orderedAttempts(attempts: Attempt[]) {
  return [...attempts].sort((a, b) => a.date.localeCompare(b.date) ||
    (a.answeredAt ?? "").localeCompare(b.answeredAt ?? ""));
}

export function isIndependent(attempt: Attempt) {
  // Legacy saves have no evidence about assistance. Keep their history,
  // but never retroactively certify an independent answer.
  return attempt.independent === true && attempt.hintsUsed === 0 &&
    attempt.solutionViewed === false && typeof attempt.answer === "string";
}

export function canAnswerIndependently(progress: Progress, problemId: string, date: string, hintsUsed: number, solutionViewed: boolean) {
  const support = progress.practiceSupport[problemId];
  return hintsUsed === 0 && !solutionViewed &&
    !(support?.date === date && (support.hintsUsed > 0 || support.solutionViewed)) &&
    !progress.attempts.some(a => a.problemId === problemId && a.date === date);
}

export function problemMastery(progress: Progress, problemId: string, today: string) {
  const history = orderedAttempts(progress.attempts.filter(a => a.problemId === problemId && a.date <= today));
  const last = history.at(-1);
  const days = new Set<string>();
  for (const attempt of history) {
    if (!attempt.correct) days.clear();
    else if (isIndependent(attempt)) days.add(attempt.date);
  }
  const lastIndependent = [...days].at(-1);
  const independent = lastIndependent !== undefined;
  const reviewDue = !!lastIndependent && addDays(lastIndependent, 30) <= today;
  const retained = days.size >= 2 && !reviewDue;
  return {
    last, independent, retained, reviewDue,
    state: retained ? "retained" : independent ? "practiced" : history.length ? "learning" : "unseen",
    label: reviewDue ? "Пора повторить" : retained ? "Подтверждено повторением" : independent ? "Решено самостоятельно" : last?.correct ? "Решено с помощью / по старым данным" : history.length ? "Нужно разобрать" : "Не начато",
  };
}

export function libraryStatus(progress: Progress, problem: SavedProblem, today: string): SavedProblem["status"] {
  if (!problem.sourceProblemId) return problem.status;
  if (problem.reviewRequestedOn) return "review";
  const last = problemMastery(progress, problem.sourceProblemId, today).last;
  return last ? last.correct ? "solved" : "review" : "not-started";
}
