import { getDbExec } from "@agent-native/core/db";

/**
 * Change log.
 *
 * One row per recorded change: who did it, what changed, when. The table is
 * created on first use, additively, so a deploy does not depend on a migration
 * step. Recording is best-effort: a failure to write a log row must never fail
 * the change the user asked for.
 */

export type ChangeEntry = {
  actorEmail: string;
  category:
    | "progress"
    | "weights"
    | "work state"
    | "firefighting"
    | "building"
    | "user"
    | "account";
  action: string;
  target?: string;
  summary: string;
  detail?: Record<string, unknown>;
};

let tableReady = false;

export async function ensureChangeLogTable() {
  if (tableReady) return;
  const exec = getDbExec();
  await exec.execute({
    sql: `CREATE TABLE IF NOT EXISTS change_log (
      id text PRIMARY KEY,
      actor_email text NOT NULL,
      category text NOT NULL,
      action text NOT NULL,
      target text,
      summary text NOT NULL,
      detail jsonb,
      created_at timestamptz NOT NULL DEFAULT now()
    )`,
  });
  await exec.execute({
    sql: "CREATE INDEX IF NOT EXISTS change_log_created_at_idx ON change_log (created_at DESC)",
  });
  tableReady = true;
}

export async function recordChange(entry: ChangeEntry) {
  try {
    await ensureChangeLogTable();
    await getDbExec().execute({
      sql: "INSERT INTO change_log (id, actor_email, category, action, target, summary, detail) VALUES (?, ?, ?, ?, ?, ?, ?::jsonb)",
      args: [
        crypto.randomUUID(),
        entry.actorEmail,
        entry.category,
        entry.action,
        entry.target ?? null,
        entry.summary,
        entry.detail ? JSON.stringify(entry.detail) : null,
      ],
    });
  } catch (error) {
    // Never let the log break the change it was recording.
    console.error("[change-log] could not record an entry", error);
  }
}
