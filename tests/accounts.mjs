// Run against an isolated local test server, never a shared/live installation.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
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
const mailDir = process.env.TEST_MAIL_DIR;
const verifyReturn = "/account?verified=1";
const resetReturn = "/account?reset=1";
const emailA = "a-" + suffix + "@example.test";
const emailB = "b-" + suffix + "@example.test";

async function mailFor(email, kind, count = 1) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const files = await readdir(mailDir).catch(error => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    const inbox = [];
    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      const contents = await readFile(join(mailDir, file), "utf8");
      // The local delivery thread may still be writing the file.
      if (!contents.endsWith("}")) continue;
      const mail = JSON.parse(contents);
      if (mail.email === email && mail.kind === kind) inbox.push(mail);
    }
    if (inbox.length >= count) return inbox[0];
    await delay(125);
  }
  assert.fail("Expected account email to reach the isolated local outbox.");
}

async function createAccount(name, email) {
  const signup = await request("/api/auth/sign-up/email", {
    body: { name, email, password, callbackURL: verifyReturn },
  });
  assert.equal(signup.status, 200, JSON.stringify(signup.data));
  if (!mailDir) {
    assert.ok(signup.cookie);
    return signup;
  }

  assert.equal(signup.data.token, null);
  const signIn = () => request("/api/auth/sign-in/email", { body: { email, password } });
  const blocked = await signIn();
  assert.equal(blocked.status, 403);
  assert.equal(blocked.data.code, "EMAIL_NOT_VERIFIED");
  const mail = await mailFor(email, "verify");
  assert.equal(new URL(mail.url).origin, base);
  if (email === emailA) {
    const resend = await request("/api/auth/send-verification-email", {
      body: { email, callbackURL: verifyReturn },
    });
    assert.equal(resend.status, 200);
    await mailFor(email, "verify", 2);
  }
  const confirmation = await fetch(mail.url, { redirect: "manual" });
  assert.equal(confirmation.status, 302);
  assert.equal(new URL(confirmation.headers.get("location"), base).search, "?verified=1");
  const session = await signIn();
  assert.equal(session.status, 200);
  assert.ok(session.cookie);
  assert.equal(session.data.user.emailVerified, true);
  return session;
}

const a = await createAccount("Test A", emailA);
const b = await createAccount("Test B", emailB);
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

if (mailDir) {
  const requestReset = email => request("/api/auth/request-password-reset", {
    body: { email, redirectTo: resetReturn },
  });
  const existing = await requestReset(emailA);
  const unknown = await requestReset("unknown-" + suffix + "@example.test");
  assert.equal(existing.status, 200);
  assert.equal(unknown.status, 200);
  assert.deepEqual(existing.data, unknown.data);
  const mail = await mailFor(emailA, "reset");
  assert.equal(new URL(mail.url).origin, base);
  const follow = await fetch(mail.url, { redirect: "manual" });
  assert.equal(follow.status, 302);
  const callback = new URL(follow.headers.get("location"), base);
  assert.equal(callback.pathname, "/account");
  assert.equal(callback.searchParams.get("reset"), "1");
  const token = callback.searchParams.get("token");
  assert.ok(token);
  const newPassword = "New-test-Password-39!";
  const apply = value => request("/api/auth/reset-password", { body: { token, newPassword: value } });
  assert.equal((await apply("too-short")).status, 400);
  assert.equal((await apply(newPassword)).status, 200);
  assert.equal((await apply(newPassword)).status, 400);
  assert.equal((await request("/api/progress", { cookie: again.cookie })).status, 401);
  assert.equal((await request("/api/auth/sign-in/email", { body: { email: emailA, password } })).status, 401);
  const afterReset = await request("/api/auth/sign-in/email", { body: { email: emailA, password: newPassword } });
  assert.equal(afterReset.status, 200);
  assert.equal(afterReset.data.user.id, a.data.user.id);
  assert.deepEqual((await request("/api/progress", { cookie: afterReset.cookie })).data.progress, recovered);
  console.log("PASS: verification required, resend, neutral reset response, single-use reset link, session revocation and data retention.");
}

// Username accounts keep recovery and study data independent from email delivery.
const username = "student_" + suffix.slice(0, 8);
const credentials = { name: "Ученик Ornek", username, password: "fJ7!x4%SqM" };
const registerUsername = body => request("/api/auth/register-username", { body });
for (const weak of ["ааааааааааааааа", "1234567890", "password12345"]) {
  const rejected = await registerUsername({ ...credentials, password: weak });
  assert.equal(rejected.status, 400, JSON.stringify(rejected.data));
  assert.equal(rejected.data.code, "WEAK_PASSWORD");
}
const signed = await registerUsername(credentials);
assert.equal(signed.status, 200, JSON.stringify(signed.data));
assert.equal(signed.cookie, "");
assert.equal(signed.data.recoveryCodes.length, 5);
assert.equal(new Set(signed.data.recoveryCodes).size, 5);
const duplicate = await registerUsername({ ...credentials, username: username.toUpperCase() });
assert.equal(duplicate.status, 409, JSON.stringify(duplicate.data));
assert.equal(duplicate.data.code, "USERNAME_TAKEN");

const usernameSession = await request("/api/auth/sign-in/username", {
  body: { username, password: credentials.password },
});
assert.equal(usernameSession.status, 200);
assert.ok(usernameSession.cookie);
const currentUser = (await request("/api/auth/get-session", { cookie: usernameSession.cookie })).data.user;
assert.equal(currentUser.username, username);
const accountProgress = (await request("/api/progress", { cookie: usernameSession.cookie })).data.progress;
const studyProgress = { ...accountProgress, completedLessons: { quadratic: "2026-11-15" } };
assert.equal((await request("/api/progress", {
  cookie: usernameSession.cookie,
  method: "PUT",
  body: { ownerId: currentUser.id, revision: 0, progress: studyProgress },
})).status, 200);

const recover = (code, password) => request("/api/auth/recover-username", { body: { username, code, password } });
const signInUsername = password => request("/api/auth/sign-in/username", {
  body: { username: username.toUpperCase(), password },
});
const code = signed.data.recoveryCodes[0];
assert.equal((await recover(code, "aaaaaaaaaaaa111")).status, 400);
const newPassword = "Jr9$wm2%Tq";
const recoveredUsername = await recover(code, newPassword);
assert.equal(recoveredUsername.status, 200, JSON.stringify(recoveredUsername.data));
assert.equal((await recover(code, newPassword)).data.code, "INVALID_RECOVERY_CODE");
assert.equal((await request("/api/progress", { cookie: usernameSession.cookie })).status, 401);
assert.equal((await signInUsername(credentials.password)).status, 401);
const signedAgain = await signInUsername(newPassword);
assert.equal(signedAgain.status, 200);
assert.deepEqual((await request("/api/progress", { cookie: signedAgain.cookie })).data.progress, studyProgress);

const renew = password => request("/api/auth/renew-recovery-codes", { cookie: signedAgain.cookie, body: { password } });
assert.equal((await renew("incorrect")).status, 401);
const renewed = await renew(newPassword);
assert.equal(renewed.status, 200, JSON.stringify(renewed.data));
assert.equal(renewed.data.recoveryCodes.length, 5);
assert.equal((await recover(signed.data.recoveryCodes[1], newPassword)).data.code, "INVALID_RECOVERY_CODE");
console.log("PASS: 10-character strong passwords, weak-password rejection, unique usernames, single-use backup codes, rotation and data retention.");
