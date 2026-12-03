import { workspaceItemHref } from "./workspace/href";
import { lessons, problems } from "./content";
import type { Lesson, ExplanationLevel } from "./content-types";
import type { Progress } from "./progress-data";
import { addDays, todayKey } from "./dates";
import { isIndependent, orderedAttempts, problemMastery } from "./mastery";

export function topicProgress(progress: Progress, id: string, today = todayKey()) {
  const lesson = lessons.find((l) => l.id === id)!;
  const states = lesson.problemIds.map(p => problemMastery(progress, p, today));
  const count = states.filter(s => s.independent).length;
  const retained = states.filter(s => s.retained).length;
  const read = !!progress.completedLessons[id];
  const mastered = states.length >= 2 && retained === states.length;
  const needsReview = states.some(s => s.last?.correct === false || s.reviewDue);
  const state = needsReview ? "review" : mastered ? "retained" : count > 0 ? "practiced"
    : read || states.some(s => s.last) ? "learning" : "unseen";
  return {
    count, retained,
    read,
    state,
    mastered,
    label: {
      review: "Нужно повторить",
      retained: "Подтверждено на задачах",
      practiced: "Есть самостоятельные ответы",
      learning: "В процессе",
      unseen: "Пока нет данных",
    }[state],
  };
}

// One success per calendar day advances the interval. Repeating an answer in
// the same sitting must not postpone the next review by weeks.
export function courseAttempts(progress: Progress) {
  const ids = new Set(problems.map((p) => p.id));
  return progress.attempts.filter((a) => ids.has(a.problemId));
}

export function revisionQueue(progress: Progress, today: string) {
  const materials = [
    ...problems.map((problem) => ({
      id: problem.id,
      title: problem.title,
      kind: "practice" as const,
      href: `/practice?problem=${problem.id}&mode=independent`,
      problem,
      requested: progress.workspace.problems.find(
        (p) => p.sourceProblemId === problem.id && p.reviewEnabled,
      )?.reviewRequestedOn,
    })),
    ...progress.workspace.problems
      .filter((p) => !p.sourceProblemId && p.reviewEnabled)
      .map((p) => ({
        id: `saved:${p.id}`,
        title: p.title || "Без названия",
        kind: "saved" as const,
        href: workspaceItemHref("library", p.id),
        problem: undefined,
        requested: p.reviewRequestedOn,
      })),
  ];
  return materials
    .flatMap((material) => {
      const attempts = orderedAttempts(progress.attempts.filter((a) => a.problemId === material.id && a.date <= today));
      if (!attempts.length && !material.requested) return [];
      let successDays = new Set<string>();
      for (const attempt of attempts) {
        if (!attempt.correct) successDays = new Set();
        else if (material.kind === "saved" || isIndependent(attempt)) successDays.add(attempt.date);
        else successDays = new Set();
      }
      const last = attempts[attempts.length - 1];
      const interval = [1, 3, 7, 14, 30][
        Math.min(4, Math.max(0, successDays.size - 1))
      ];
      const scheduled = last
        ? last.correct
          ? addDays(last.date, interval)
          : last.date
        : null;
      const due =
        material.requested && (!scheduled || material.requested < scheduled)
          ? material.requested
          : scheduled!;
      const reasonKey =
        material.requested && due === material.requested
          ? "requestedReason"
          : last?.correct
            ? "rememberReason"
            : "mistakeReason";
      return [
        {
          ...material,
          due,
          ready: due <= today,
          reasonKey,
          reason:
            reasonKey === "requestedReason"
              ? "Добавлено тобой"
              : last?.correct
                ? "Закрепить в памяти"
                : "Разобрать ошибку",
        },
      ];
    })
    .sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
}

export function weeklyReport(progress: Progress, today: string) {
  const start = addDays(today, -6);
  const within = (date: string) => date >= start && date <= today;
  const attempts = courseAttempts(progress).filter((a) => within(a.date));
  const completed = lessons.filter((l) =>
    within(progress.completedLessons[l.id] ?? ""),
  );
  const days = new Set([
    ...attempts.map((a) => a.date),
    ...completed.map((l) => progress.completedLessons[l.id]),
  ]);
  return {
    days: days.size,
    lessons: completed.length,
    solved: new Set(attempts.filter((a) => a.correct).map((a) => a.problemId))
      .size,
    attempts: attempts.length,
  };
}

export function achievements(progress: Progress) {
  const solved = new Set(
    courseAttempts(progress)
      .filter((a) => a.correct)
      .map((a) => a.problemId),
  );
  const fixed = problems.some((p) => {
    const history = progress.attempts
      .filter((a) => a.problemId === p.id)
      .sort((a, b) => a.date.localeCompare(b.date));
    const firstError = history.findIndex((a) => !a.correct);
    return (
      firstError >= 0 && history.slice(firstError + 1).some((a) => a.correct)
    );
  });
  return [
    {
      title: "Первое понимание",
      text: "Отметить один урок изученным",
      earned: lessons.some((l) => progress.completedLessons[l.id]),
    },
    {
      title: "От идеи к решению",
      text: "Верно решить 5 разных задач",
      earned: solved.size >= 5,
    },
    {
      title: "Ошибка стала опытом",
      text: "Исправить ответ после ошибки",
      earned: fixed,
    },
    {
      title: "Тема в руках",
      text: "Самостоятельно решить и повторить разные задачи темы",
      earned: lessons.some((l) => topicProgress(progress, l.id).mastered),
    },
  ];
}

export type LessonBlock = {
  id: string;
  title: string;
  kind:
    | "intro"
    | "foundations"
    | "theory"
    | "advanced"
    | "example"
    | "mistakes"
    | "recap";
  index?: number;
};
export function lessonBlocks(
  lesson: Lesson,
  level: ExplanationLevel,
): LessonBlock[] {
  return [
    { id: "idea", title: "Понять идею", kind: "intro" },
    ...(level === "foundations"
      ? [
          {
            id: "foundations",
            title: "Вспомним основу",
            kind: "foundations",
          } as const,
        ]
      : []),
    ...Array.from(
      { length: Math.ceil(lesson.theory.steps.length / 2) },
      (_, i) => ({
        id: `theory-${i}`,
        title: lesson.theory.steps[i * 2].title,
        kind: "theory" as const,
        index: i,
      }),
    ),
    ...(level === "advanced"
      ? [
          {
            id: "proof",
            title: "Почему это работает",
            kind: "advanced",
          } as const,
        ]
      : []),
    ...lesson.examples.map((e, i) => ({
      id: `example-${i}`,
      title: `Пример ${i + 1}: ${e.title}`,
      kind: "example" as const,
      index: i,
    })),
    { id: "mistakes", title: "Где легко ошибиться", kind: "mistakes" },
    { id: "recap", title: "Соберём всё вместе", kind: "recap" },
  ];
}
