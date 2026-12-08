import { getDbExec } from "@agent-native/core/db";
import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { ensureChangeLogTable } from "../server/change-log.js";
import { eq } from "drizzle-orm";

export default defineAction({
  description: "List recent recorded changes: who changed what, and when.",
  schema: z.object({ limit: z.number().min(1).max(500).optional() }),
  http: { method: "GET" },
  requiresAuth: true,
  run: async ({ limit }) => {
    const email = getRequestUserEmail();
    if (!email) fail("Authentication required", { statusCode: 401 });
    const db = getDb();
    const [user] = await db
      .select({
        role: schema.projectUsers.role,
        active: schema.projectUsers.active,
      })
      .from(schema.projectUsers)
      .where(eq(schema.projectUsers.email, email))
      .limit(1);
    if (!user?.active) fail("This account is not active", { statusCode: 403 });

    await ensureChangeLogTable();
    const rows = await getDbExec().execute({
      sql: `SELECT c.id, c.created_at, COALESCE(p.display_name, c.actor_email) AS actor_name,
                   c.category, c.action, c.target, c.summary, c.detail
            FROM change_log c
            LEFT JOIN project_users p ON p.email = c.actor_email
            ORDER BY c.created_at DESC
            LIMIT ?`,
      args: [limit ?? 200],
    });
    return rows.rows.map((row: Record<string, unknown>) => ({
      id: String(row.id),
      createdAt: new Date(row.created_at as string).toISOString(),
      actorName: String(row.actor_name ?? ""),
      category: String(row.category ?? ""),
      action: String(row.action ?? ""),
      target: row.target ? String(row.target) : "",
      summary: String(row.summary ?? ""),
    }));
  },
});
