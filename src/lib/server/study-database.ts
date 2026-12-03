import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";

const schema =
  "CREATE TABLE IF NOT EXISTS study_progress (user_id TEXT PRIMARY KEY, payload TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0)";

export type StudyDatabase = DatabaseSync | Pool;

export function postgresConnectionString() {
  return process.env.ORNEK_POSTGRES_URL || process.env.NETLIFY_DB_URL;
}

export function openStudyDatabase(): StudyDatabase {
  const connectionString = postgresConnectionString();
  if (connectionString) {
    const pool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 8_000,
      idleTimeoutMillis: 10_000,
      statement_timeout: 15_000,
    });
    pool.on("error", () => console.warn("An idle Ornek Study database connection closed."));
    return pool;
  }

  const dir = resolve(process.env.ORNEK_DATA_DIR || "data");
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(resolve(dir, "ornek.sqlite"));
  db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;");
  return db;
}

export async function migrateStudyDatabase(db: StudyDatabase, migrateAuth: () => Promise<void>) {
  if (db instanceof DatabaseSync) {
    db.exec(schema);
    await migrateAuth();
    return;
  }

  // Concurrent server starts must not run Better Auth migrations together.
  const lock = await db.connect();
  try {
    await lock.query("BEGIN");
    await lock.query("SELECT pg_advisory_xact_lock(1786942102)");
    await lock.query(schema);
    await migrateAuth();
    await lock.query("COMMIT");
  } catch (error) {
    await lock.query("ROLLBACK");
    throw error;
  } finally {
    lock.release();
  }
}

export async function loadStudyProgress(db: StudyDatabase, userId: string) {
  if (db instanceof DatabaseSync)
    return db.prepare("SELECT payload, revision FROM study_progress WHERE user_id=?").get(userId);
  return (await db.query("SELECT payload, revision FROM study_progress WHERE user_id=$1", [userId])).rows[0];
}

export async function saveStudyProgress(
  db: StudyDatabase, userId: string, revision: number, payload: string, initial: string,
) {
  if (db instanceof DatabaseSync) {
    db.prepare("INSERT OR IGNORE INTO study_progress(user_id,payload,revision) VALUES(?,?,0)").run(userId, initial);
    return db.prepare("UPDATE study_progress SET payload=?, revision=revision+1 WHERE user_id=? AND revision=?")
      .run(payload, userId, revision).changes !== 0;
  }
  await db.query("INSERT INTO study_progress(user_id,payload,revision) VALUES($1,$2,0) ON CONFLICT(user_id) DO NOTHING", [userId, initial]);
  const result = await db.query("UPDATE study_progress SET payload=$1, revision=revision+1 WHERE user_id=$2 AND revision=$3", [payload, userId, revision]);
  return result.rowCount === 1;
}
