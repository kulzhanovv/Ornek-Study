import { parseDate } from "../dates";
export type WorkspaceLocale = "ru" | "kk" | "en";
export type MaterialKind = "note" | "problem" | "experiment";
export type ProblemStatus = "not-started" | "in-progress" | "solved" | "review";
export type WorkspaceNote = {
  id: string;
  title: string;
  body: string;
  category: string;
  tags: string[];
  topicIds: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
};
export type SavedProblem = {
  id: string;
  title: string;
  prompt: string;
  formula: string;
  solution: string;
  notes: string;
  category: string;
  difficulty: "basic" | "medium" | "hard";
  tags: string[];
  topicIds: string[];
  source: string;
  sourceProblemId: string | null;
  status: ProblemStatus;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  reviewEnabled: boolean;
  reviewRequestedOn: string | null;
};
export type ProblemCollection = {
  id: string;
  title: string;
  createdAt: string;
};
export type CollectionItem = { collectionId: string; problemId: string };
export type MaterialReference = { kind: MaterialKind; id: string; at: string };
export type WorkspaceActivity = MaterialReference & {
  action: "created" | "edited" | "reviewed";
};
export type WorkspaceData = {
  version: 1;
  notes: WorkspaceNote[];
  problems: SavedProblem[];
  collections: ProblemCollection[];
  collectionItems: CollectionItem[];
  recent: MaterialReference[];
  activity: WorkspaceActivity[];
};
export type MathExperiment = {
  id: string;
  title: string;
  expressions: string[];
  a: number;
  b?: number;
  c?: number;
  description?: string;
  favorite?: boolean;
  topicIds?: string[];
  createdAt?: string;
  updatedAt?: string;
};
export const workspaceLimits = {
  notes: 100,
  problems: 200,
  collections: 50,
  body: 20000,
  prompt: 10000,
  description: 2000,
  title: 120,
};
export function emptyWorkspace(): WorkspaceData {
  return {
    version: 1,
    notes: [],
    problems: [],
    collections: [],
    collectionItems: [],
    recent: [],
    activity: [],
  };
}
const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.length <= max;
const id = (v: unknown): v is string => text(v, 100) && v.length > 0;
const calendar = (v: unknown): boolean => {
  try {
    if (typeof v !== "string") return false;
    parseDate(v);
    return true;
  } catch {
    return false;
  }
};
const stamp = (v: unknown): v is string =>
  text(v, 40) && Number.isFinite(Date.parse(v));
const strings = (v: unknown, count = 12): v is string[] =>
  Array.isArray(v) && v.length <= count && v.every((x) => text(x, 100));
function base(v: unknown): v is Record<string, unknown> {
  return (
    record(v) &&
    id(v.id) &&
    text(v.title, 120) &&
    strings(v.tags) &&
    strings(v.topicIds) &&
    text(v.category, 80) &&
    typeof v.favorite === "boolean" &&
    stamp(v.createdAt) &&
    stamp(v.updatedAt)
  );
}
function reference(v: unknown): boolean {
  return (
    record(v) &&
    ["note", "problem", "experiment"].includes(String(v.kind)) &&
    id(v.id) &&
    stamp(v.at)
  );
}
function unique(v: unknown[], key: (v: any) => string) {
  return new Set(v.map(key)).size === v.length;
}

// Missing workspace is the only migration case. Reject corrupt workspace data
// rather than silently filtering out someone's documents.
export function readWorkspace(value: unknown): WorkspaceData {
  if (value === undefined) return emptyWorkspace();
  if (
    !record(value) ||
    value.version !== 1 ||
    !Array.isArray(value.notes) ||
    value.notes.length > 100 ||
    !value.notes.every((n) => base(n) && text(n.body, 20000)) ||
    !Array.isArray(value.problems) ||
    value.problems.length > 200 ||
    !value.problems.every(
      (p) =>
        base(p) &&
        text(p.prompt, 10000) &&
        text(p.formula, 2000) &&
        text(p.solution, 20000) &&
        text(p.notes, 10000) &&
        text(p.source, 1000) &&
        (p.sourceProblemId === null || id(p.sourceProblemId)) &&
        ["basic", "medium", "hard"].includes(String(p.difficulty)) &&
        ["not-started", "in-progress", "solved", "review"].includes(
          String(p.status),
        ) &&
        typeof p.reviewEnabled === "boolean" &&
        (p.reviewRequestedOn === null || calendar(p.reviewRequestedOn)),
    ) ||
    !Array.isArray(value.collections) ||
    value.collections.length > 50 ||
    !value.collections.every(
      (c) => record(c) && id(c.id) && text(c.title, 80) && stamp(c.createdAt),
    ) ||
    !Array.isArray(value.collectionItems) ||
    value.collectionItems.length > 10000 ||
    !value.collectionItems.every(
      (c) => record(c) && id(c.collectionId) && id(c.problemId),
    ) ||
    !Array.isArray(value.recent) ||
    value.recent.length > 20 ||
    !value.recent.every(reference) ||
    !Array.isArray(value.activity) ||
    value.activity.length > 40 ||
    !value.activity.every(
      (a) =>
        reference(a) &&
        record(a) &&
        ["created", "edited", "reviewed"].includes(String(a.action)),
    )
  )
    throw new Error(
      "Workspace: unsupported or damaged data. Your saved data has not been changed.",
    );
  const result = value as unknown as WorkspaceData;
  if (
    ![result.notes, result.problems, result.collections].every((items) =>
      unique(items, (v) => v.id),
    ) ||
    !unique(result.collectionItems, (v) => `${v.collectionId}:${v.problemId}`)
  )
    throw new Error("Duplicate workspace identifiers");
  if (
    !result.collectionItems.every(
      (item) =>
        result.collections.some((c) => c.id === item.collectionId) &&
        result.problems.some((p) => p.id === item.problemId),
    )
  )
    throw new Error("Invalid collection reference");
  return result;
}
export function addActivity(
  data: WorkspaceData,
  event: WorkspaceActivity,
): WorkspaceData {
  const first = data.activity[0];
  const same =
    first &&
    first.kind === event.kind &&
    first.id === event.id &&
    first.action === event.action &&
    Date.parse(event.at) - Date.parse(first.at) < 60000;
  return {
    ...data,
    activity: [event, ...(same ? data.activity.slice(1) : data.activity)].slice(
      0,
      40,
    ),
  };
}
export function removeMaterial(
  data: WorkspaceData,
  kind: MaterialKind,
  id: string,
): WorkspaceData {
  return {
    ...data,
    notes: kind === "note" ? data.notes.filter((n) => n.id !== id) : data.notes,
    problems:
      kind === "problem"
        ? data.problems.filter((p) => p.id !== id)
        : data.problems,
    collectionItems:
      kind === "problem"
        ? data.collectionItems.filter((i) => i.problemId !== id)
        : data.collectionItems,
    recent: data.recent.filter((r) => !(r.kind === kind && r.id === id)),
    activity: data.activity.filter((r) => !(r.kind === kind && r.id === id)),
  };
}
export function mergeWorkspace(
  account: WorkspaceData,
  guest: WorkspaceData,
): WorkspaceData {
  const merge = <T extends { id: string }>(a: T[], b: T[]) => [
    ...a,
    ...b.filter((v) => !a.some((x) => x.id === v.id)),
  ];
  const collections = merge(account.collections, guest.collections);
  const notes = merge(account.notes, guest.notes),
    problems = merge(account.problems, guest.problems);
  if (notes.length > 100 || problems.length > 200 || collections.length > 50)
    throw new Error(
      "Недостаточно места для переноса Workspace. Данные не изменены.",
    );
  return {
    ...account,
    notes,
    problems,
    collections,
    collectionItems: [
      ...account.collectionItems,
      ...guest.collectionItems.filter(
        (i) =>
          !account.collectionItems.some(
            (x) =>
              x.collectionId === i.collectionId && x.problemId === i.problemId,
          ),
      ),
    ],
    recent: [
      ...account.recent,
      ...guest.recent.filter(
        (r) => !account.recent.some((x) => x.kind === r.kind && x.id === r.id),
      ),
    ]
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 20),
    activity: [
      ...account.activity,
      ...guest.activity.filter(
        (r) =>
          !account.activity.some(
            (x) => x.kind === r.kind && x.id === r.id && x.at === r.at,
          ),
      ),
    ]
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 40),
  };
}
export function materialHref(kind: MaterialKind, id: string) {
  return `/workspace/${kind === "note" ? "notebook" : kind === "problem" ? "library" : "lab"}/${encodeURIComponent(id)}`;
}
export function readExperiments(value: unknown): MathExperiment[] {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > 30 ||
    !value.every(
      (g) =>
        record(g) &&
        id(g.id) &&
        text(g.title, 120) &&
        Array.isArray(g.expressions) &&
        g.expressions.length > 0 &&
        g.expressions.length <= 5 &&
        g.expressions.every((x) => text(x, 150)) &&
        typeof g.a === "number" &&
        Number.isFinite(g.a) &&
        [g.b, g.c].every(
          (x) =>
            x === undefined || (typeof x === "number" && Number.isFinite(x)),
        ) &&
        (g.description === undefined || text(g.description, 2000)) &&
        (g.favorite === undefined || typeof g.favorite === "boolean") &&
        (g.topicIds === undefined || strings(g.topicIds)) &&
        (g.createdAt === undefined || stamp(g.createdAt)) &&
        (g.updatedAt === undefined || stamp(g.updatedAt)),
    )
  )
    throw new Error("Invalid saved experiments");
  if (!unique(value, (v) => v.id))
    throw new Error("Duplicate experiment identifiers");
  return value as MathExperiment[];
}
