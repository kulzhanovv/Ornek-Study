// Run against an isolated local test server, never a shared/live installation.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
require("./register.cjs");
const { mergeProgress } = require("../src/lib/progress-merge.ts");
const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3010";
if (!["localhost", "127.0.0.1"].includes(new URL(base).hostname))
  throw new Error("Local test server required");
async function request(path, { cookie, body, origin = base, method } = {}) {
  const res = await fetch(base + path, {
    method: method || (body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return {
    status: res.status,
    data: await res.json(),
    cookie: res.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; "),
  };
}
const suffix = randomUUID();
const password = "Test-only-Password-47!";
const a = await request("/api/auth/sign-up/email", {
  body: { name: "Test A", email: `a-${suffix}@example.test`, password },
});
assert.equal(a.status, 200, JSON.stringify(a.data));
assert.ok(a.cookie);
const b = await request("/api/auth/sign-up/email", {
  body: { name: "Test B", email: `b-${suffix}@example.test`, password },
});
assert.equal(b.status, 200);
assert.equal((await request("/api/progress")).status, 401);
const initial = await request("/api/progress", { cookie: a.cookie });
assert.equal(initial.status, 200);
const payload = {
  ownerId: a.data.user.id,
  revision: 0,
  progress: {
    ...initial.data.progress,
    completedLessons: { quadratic: "2026-11-15" },
    focusMode: true,
    lessonPositions: { quadratic: "theory-2" },
    graphs: [{ id: "test-graph", title: "Square", expressions: ["x^2"], a: 1 }],
    workspaceLocale: "kk",
    examPreparation: {
      version: 1,
      active: "sat-math",
      goals: { "sat-math": { target: 700, weeks: 12, weeklyMinutes: 120, start: "2026-11-29", language: "en" } },
      answers: { "sat-linear-1-v1": "7" },
    },
    workspace: {
      version: 1,
      notes: [
        {
          id: "private-note",
          title: "Private theorem",
          body: "$x^2$",
          category: "Algebra",
          tags: ["proof"],
          topicIds: ["quadratic"],
          favorite: true,
          createdAt: "2026-11-17T10:00:00Z",
          updatedAt: "2026-11-17T10:00:00Z",
        },
      ],
      problems: [],
      collections: [],
      collectionItems: [],
      recent: [],
      activity: [],
    },
  },
};
assert.equal(
  (
    await request("/api/progress", {
      cookie: a.cookie,
      body: payload,
      method: "PUT",
      origin: "https://untrusted.example",
    })
  ).status,
  403,
);
assert.equal(
  (
    await request("/api/progress", {
      cookie: b.cookie,
      body: payload,
      method: "PUT",
    })
  ).status,
  403,
);
assert.equal(
  (
    await request("/api/progress", {
      cookie: a.cookie,
      body: payload,
      method: "PUT",
    })
  ).status,
  200,
);
assert.equal(
  (
    await request("/api/progress", {
      cookie: a.cookie,
      body: payload,
      method: "PUT",
    })
  ).status,
  409,
);
assert.deepEqual(
  (await request("/api/progress", { cookie: b.cookie })).data.progress
    .completedLessons,
  {},
);
assert.equal(
  (await request("/api/progress", { cookie: a.cookie })).data.progress.graphs[0]
    .title,
  "Square",
);
assert.equal(
  (
    await request("/api/auth/sign-in/email", {
      body: {
        email: `a-${suffix}@example.test`,
        password: "Incorrect-password",
      },
    })
  ).status,
  401,
);
await request("/api/auth/sign-out", { cookie: a.cookie, body: {} });
assert.equal(
  (await request("/api/progress", { cookie: a.cookie })).status,
  401,
);
const again = await request("/api/auth/sign-in/email", {
  body: { email: `a-${suffix}@example.test`, password },
});
assert.equal(again.status, 200);
assert.equal(
  (await request("/api/progress", { cookie: again.cookie })).data.progress
    .completedLessons.quadratic,
  "2026-11-15",
);
const saved = (await request("/api/progress", { cookie: again.cookie })).data
  .progress;
assert.equal(saved.focusMode, true);
assert.equal(saved.lessonPositions.quadratic, "theory-2");
assert.equal(saved.workspaceLocale, "kk");
assert.deepEqual(saved.examPreparation, payload.progress.examPreparation);
assert.equal(saved.workspace.notes[0].body, "$x^2$");
assert.equal(
  (await request("/api/progress", { cookie: b.cookie })).data.progress.workspace
    .notes.length,
  0,
);
const invalid = structuredClone(payload);
invalid.revision = 1;
invalid.progress.workspace.notes[0].body = null;
assert.equal(
  (
    await request("/api/progress", {
      cookie: again.cookie,
      body: invalid,
      method: "PUT",
    })
  ).status,
  400,
);
assert.equal(
  (await request("/api/progress", { cookie: again.cookie })).data.progress
    .workspace.notes[0].body,
  "$x^2$",
);
const starting = (await request("/api/progress", { cookie: again.cookie })).data;
const local = structuredClone(starting.progress);
const remote = structuredClone(starting.progress);
local.workspace.notes[0].body = "Local study text";
local.solutionMode = "always";
local.practiceSupport["quadratic-roots"] = { date: "2026-11-23", hintsUsed: 1, solutionViewed: true };
local.attempts.push({ id: "evidence-test", problemId: "quadratic-roots", date: "2026-11-23", answeredAt: "2026-11-23T10:00:00Z", correct: true, answer: "3", hintsUsed: 1, solutionViewed: true, independent: false, durationMs: 12000 });
remote.workspace.notes[0].category = "Remote category";
assert.equal((await request("/api/progress", { cookie: again.cookie, method: "PUT", body: { ownerId: a.data.user.id, revision: starting.revision, progress: remote } })).status, 200);
assert.equal((await request("/api/progress", { cookie: again.cookie, method: "PUT", body: { ownerId: a.data.user.id, revision: starting.revision, progress: local } })).status, 409);
const latest = (await request("/api/progress", { cookie: again.cookie })).data;
const merged = mergeProgress(starting.progress, local, latest.progress);
assert.equal((await request("/api/progress", { cookie: again.cookie, method: "PUT", body: { ownerId: a.data.user.id, revision: latest.revision, progress: merged } })).status, 200);
const recovered = (await request("/api/progress", { cookie: again.cookie })).data.progress;
assert.equal(recovered.workspace.notes[0].body, "Local study text");
assert.equal(recovered.workspace.notes[0].category, "Remote category");
assert.equal(recovered.solutionMode, "always");
assert.deepEqual(recovered.examPreparation, payload.progress.examPreparation);
assert.deepEqual(recovered.attempts.at(-1), local.attempts.at(-1));
assert.equal(recovered.practiceSupport["quadratic-roots"].solutionViewed, true);
console.log("PASS: accounts, isolation, CSRF, validation, 409 merge/retry recovery and learning evidence persistence.");
