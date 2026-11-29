import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Mark buildings as having a panel (with the panel Sn/no code), or clear the mark with an empty code. Keeps the firefighting data in notes. Site Manager only.",
  schema: z.object({
    items: z
      .array(
        z.object({
          buildingId: z.string().min(1),
          panel: z.string().max(40),
        }),
      )
      .min(1)
      .max(200),
  }),
  requiresAuth: true,
  run: async ({ items }) => {
    const email = getRequestUserEmail();
    if (!email) fail("Authentication required", { statusCode: 401 });
    const db = getDb();
    const [user] = await db
      .select({ role: schema.projectUsers.role })
      .from(schema.projectUsers)
      .where(
        and(
          eq(schema.projectUsers.email, email),
          eq(schema.projectUsers.active, true),
        ),
      )
      .limit(1);
    if (!user || user.role !== "Site Manager")
      fail("Only the Site Manager can set panel flags", { statusCode: 403 });
    const updated: string[] = [];
    const skipped: string[] = [];
    for (const item of items) {
      const [building] = await db
        .select({ notes: schema.buildings.notes })
        .from(schema.buildings)
        .where(eq(schema.buildings.id, item.buildingId))
        .limit(1);
      if (!building) {
        skipped.push(item.buildingId);
        continue;
      }
      let obj: Record<string, unknown> = {};
      const existing = building.notes ?? "";
      if (existing.trim()) {
        try {
          const parsed = JSON.parse(existing);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
            throw new Error("not an object");
          obj = parsed;
        } catch {
          // Other free-text notes: never overwrite.
          skipped.push(item.buildingId);
          continue;
        }
      }
      const code = item.panel.trim();
      if (code) obj.panel = code;
      else delete obj.panel;
      const notes = Object.keys(obj).length ? JSON.stringify(obj) : "";
      await db
        .update(schema.buildings)
        .set({ notes })
        .where(eq(schema.buildings.id, item.buildingId));
      updated.push(item.buildingId);
    }
    return { ok: true, updated, skipped };
  },
});
