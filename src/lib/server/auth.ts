import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";

export const appOrigin = process.env.BETTER_AUTH_URL || "http://127.0.0.1:3000";
export const googleEnabled = !!(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);
function makeDatabase() {
  const dir = resolve(process.env.ORNEK_DATA_DIR || "data");
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(resolve(dir, "ornek.sqlite"));
  db.exec(
    "PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;",
  );
  db.exec(
    `CREATE TABLE IF NOT EXISTS study_progress (user_id TEXT PRIMARY KEY, payload TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0)`,
  );
  return db;
}
function secret() {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
  if (
    !["127.0.0.1", "localhost", "[::1]"].includes(new URL(appOrigin).hostname)
  )
    throw new Error("Set BETTER_AUTH_SECRET before hosting.");
  const path = resolve(process.env.ORNEK_DATA_DIR || "data", ".auth-secret");
  try {
    writeFileSync(path, randomBytes(48).toString("base64url"), {
      flag: "wx",
      mode: 0o600,
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  return readFileSync(path, "utf8");
}
function makeAuth(db: DatabaseSync) {
  return betterAuth({
    appName: "Ornek Study",
    baseURL: appOrigin,
    secret: secret(),
    database: db,
    trustedOrigins: [appOrigin],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
    },
    socialProviders: googleEnabled
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          },
        }
      : {},
    account: { accountLinking: { enabled: false } },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 10 },
        "/sign-up/email": { window: 60, max: 5 },
      },
    },
  });
}
type Services = { db: DatabaseSync; auth: ReturnType<typeof makeAuth> };
const globalServices = globalThis as unknown as {
  ornekServices?: Promise<Services>;
};
export function getServices(): Promise<Services> {
  return (globalServices.ornekServices ??= (async () => {
    const db = makeDatabase();
    const auth = makeAuth(db);
    const migration = await getMigrations(auth.options);
    await migration.runMigrations();
    return { db, auth };
  })().catch((error) => {
    globalServices.ornekServices = undefined;
    throw error;
  }));
}
