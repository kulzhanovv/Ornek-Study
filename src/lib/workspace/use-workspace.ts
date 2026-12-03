"use client";
import { useCallback } from "react";
import { useProgress } from "../progress";
import { todayKey } from "../dates";
import { problemMastery } from "../mastery";
import { problems as studyProblems } from "../content";
import {
  addActivity,
  removeMaterial,
  materialHref,
  type MaterialKind,
  type WorkspaceNote,
  type SavedProblem,
} from "./data";

export function useWorkspace() {
  const { progress, updateWorkspace, recordAttempt, setGraphs } = useProgress();
  const createNote = useCallback(
    (title: string, body = "", topicIds: string[] = []) => {
      const id = crypto.randomUUID(),
        now = new Date().toISOString();
      updateWorkspace((data) =>
        data.notes.length >= 100
          ? data
          : addActivity(
              {
                ...data,
                notes: [
                  {
                    id,
                    title,
                    body,
                    topicIds,
                    tags: [],
                    category: "",
                    favorite: false,
                    createdAt: now,
                    updatedAt: now,
                  },
                  ...data.notes,
                ],
              },
              { kind: "note", id, at: now, action: "created" },
            ),
      );
      return id;
    },
    [updateWorkspace],
  );
  const saveNote = useCallback(
    (id: string, patch: Partial<WorkspaceNote>) => {
      const now = new Date().toISOString();
      updateWorkspace((data) =>
        addActivity(
          {
            ...data,
            notes: data.notes.map((n) =>
              n.id === id
                ? { ...n, ...patch, id, createdAt: n.createdAt, updatedAt: now }
                : n,
            ),
          },
          { kind: "note", id, at: now, action: "edited" },
        ),
      );
    },
    [updateWorkspace],
  );
  const createProblem = useCallback(
    (title: string, sourceId?: string) => {
      const id = sourceId ? `practice-${sourceId}` : crypto.randomUUID(),
        now = new Date().toISOString();
      const source = studyProblems.find((p) => p.id === sourceId);
      const latest = sourceId ? problemMastery(progress, sourceId, todayKey()).last : undefined;
      const problem: SavedProblem = {
        id,
        title: source?.title ?? title,
        prompt: source?.prompt ?? "",
        formula: source?.formula ?? "",
        solution: "",
        notes: "",
        category: source?.topic ?? "",
        difficulty:
          source?.difficulty === "Сложная"
            ? "hard"
            : source?.difficulty === "Средняя"
              ? "medium"
              : "basic",
        tags: [],
        topicIds: source ? [source.lessonId] : [],
        source: source ? "Ornek Study" : "",
        sourceProblemId: source?.id ?? null,
        status: latest ? latest.correct ? "solved" : "review" : "not-started",
        favorite: false,
        createdAt: now,
        updatedAt: now,
        reviewEnabled: false,
        reviewRequestedOn: null,
      };
      updateWorkspace((data) =>
        data.problems.some((p) => p.id === id) || data.problems.length >= 200
          ? data
          : addActivity(
              { ...data, problems: [problem, ...data.problems] },
              { kind: "problem", id, at: now, action: "created" },
            ),
      );
      return id;
    },
    [updateWorkspace, progress],
  );
  const saveProblem = useCallback(
    (id: string, patch: Partial<SavedProblem>) => {
      const now = new Date().toISOString();
      updateWorkspace((data) =>
        addActivity(
          {
            ...data,
            problems: data.problems.map((p) =>
              p.id === id
                ? {
                    ...p,
                    ...patch,
                    id,
                    createdAt: p.createdAt,
                    updatedAt: now,
                    ...(patch.status === "review" &&
                    (p.status !== "review" || !p.reviewEnabled)
                      ? { reviewEnabled: true, reviewRequestedOn: todayKey() }
                      : {}),
                  }
                : p,
            ),
          },
          { kind: "problem", id, at: now, action: "edited" },
        ),
      );
    },
    [updateWorkspace],
  );
  const openMaterial = useCallback(
    (kind: MaterialKind, id: string) => {
      updateWorkspace((data) => ({
        ...data,
        recent: [
          { kind, id, at: new Date().toISOString() },
          ...data.recent.filter((r) => !(r.kind === kind && r.id === id)),
        ].slice(0, 20),
      }));
    },
    [updateWorkspace],
  );
  const deleteMaterial = useCallback(
    (kind: MaterialKind, id: string) =>
      updateWorkspace((data) => removeMaterial(data, kind, id)),
    [updateWorkspace],
  );
  const reviewProblem = useCallback(
    (id: string, remembered: boolean) => {
      const problem = progress.workspace.problems.find((p) => p.id === id);
      if (!problem || problem.sourceProblemId) return;
      recordAttempt(problem.sourceProblemId ?? `saved:${id}`, remembered);
      const now = new Date().toISOString();
      updateWorkspace((data) =>
        addActivity(
          {
            ...data,
            problems: data.problems.map((p) =>
              p.id === id
                ? {
                    ...p,
                    status: remembered ? "solved" : "review",
                    reviewEnabled: true,
                    reviewRequestedOn: null,
                    updatedAt: now,
                  }
                : p,
            ),
          },
          { kind: "problem", id, at: now, action: "reviewed" },
        ),
      );
    },
    [progress.workspace.problems, recordAttempt, updateWorkspace],
  );
  const createCollection = useCallback(
    (title: string) => {
      const id = crypto.randomUUID();
      updateWorkspace((data) =>
        data.collections.length >= 50
          ? data
          : {
              ...data,
              collections: [
                ...data.collections,
                {
                  id,
                  title: title.trim(),
                  createdAt: new Date().toISOString(),
                },
              ],
            },
      );
      return id;
    },
    [updateWorkspace],
  );
  const setCollectionItem = useCallback(
    (collectionId: string, problemId: string, checked: boolean) => {
      updateWorkspace((data) => ({
        ...data,
        collectionItems: [
          ...data.collectionItems.filter(
            (i) =>
              !(i.collectionId === collectionId && i.problemId === problemId),
          ),
          ...(checked ? [{ collectionId, problemId }] : []),
        ],
      }));
    },
    [updateWorkspace],
  );
  const deleteCollection = useCallback(
    (id: string) =>
      updateWorkspace((data) => ({
        ...data,
        collections: data.collections.filter((c) => c.id !== id),
        collectionItems: data.collectionItems.filter(
          (i) => i.collectionId !== id,
        ),
      })),
    [updateWorkspace],
  );
  const recordExperiment = useCallback(
    (id: string, action: "created" | "edited") =>
      updateWorkspace((data) =>
        addActivity(data, {
          kind: "experiment",
          id,
          action,
          at: new Date().toISOString(),
        }),
      ),
    [updateWorkspace],
  );
  const createExperiment = (title: string) => {
    const id = crypto.randomUUID(),
      now = new Date().toISOString();
    if (progress.graphs.length >= 30) return null;
    setGraphs([
      ...progress.graphs,
      {
        id,
        title,
        description: "",
        expressions: ["a*x^2+b*x+c"],
        a: 1,
        b: 0,
        c: 0,
        favorite: false,
        topicIds: [],
        createdAt: now,
        updatedAt: now,
      },
    ]);
    recordExperiment(id, "created");
    return id;
  };
  const items = [
    ...progress.workspace.notes.map((n) => ({ kind: "note" as const, ...n })),
    ...progress.workspace.problems.map((p) => ({
      kind: "problem" as const,
      ...p,
    })),
    ...progress.graphs.map((g) => ({
      kind: "experiment" as const,
      ...g,
      updatedAt: g.updatedAt ?? "",
      favorite: g.favorite ?? false,
    })),
  ].map((item) => ({ ...item, href: materialHref(item.kind, item.id) }));
  return {
    data: progress.workspace,
    items,
    createNote,
    saveNote,
    createProblem,
    saveProblem,
    openMaterial,
    deleteMaterial,
    reviewProblem,
    createCollection,
    setCollectionItem,
    deleteCollection,
    recordExperiment,
    graphs: progress.graphs,
    setGraphs,
    createExperiment,
  };
}
