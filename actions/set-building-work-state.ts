import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { recordChange } from "../server/change-log.js";

export default defineAction({
  description:
    "Mark buildings as ACTIVE (work currently running on site) or IDLE (no work right now), separately per system: alarm work and firefighting work are independent flags. The flag is separate from the progress-based status: a building can be In progress and IDLE. Keeps the panel and firefighting data in notes. Site Manager (both systems) or Supervisor (firefighting only).",
  schema: z.object({
    items: z
      .array(
        z.object({
          buildingId: z.string().min(1),
          system: z.enum(["alarm", "firefighting"]),
          work: z.enum(["active", "idle", ""]),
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
    if (!user || (user.role !== "Site Manager" && user.role !== "Supervisor"))
      fail("Only the Site Manager or a Supervisor can set work flags", {
        statusCode: 403,
      });
    if (
      user.role !== "Site Manager" &&
      items.some((item) => item.system !== "firefighting")
    )
      fail("A Supervisor can only set the firefighting work flag", {
        statusCode: 403,
      });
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
      if (item.system === "firefighting") {
        const ff =
          obj.firefighting &&
          typeof obj.firefighting === "object" &&
          !Array.isArray(obj.firefighting)
            ? { ...(obj.firefighting as Record<string, unknown>) }
            : {};
        if (item.work) ff.work = item.work;
        else delete ff.work;
        if (Object.keys(ff).length) obj.firefighting = ff;
        else delete obj.firefighting;
      } else {
        if (item.work) obj.work = item.work;
        else delete obj.work;
      }
      const notes = Object.keys(obj).length ? JSON.stringify(obj) : "";
      await db
        .update(schema.buildings)
        .set({ notes })
        .where(eq(schema.buildings.id, item.buildingId));
      updated.push(item.buildingId);
    }
    if (updated.length) {
      await recordChange({
        actorEmail: email,
        category: "work state",
        action: "work flag",
        summary: `${updated.length} building work flag${updated.length === 1 ? "" : "s"} changed`,
        detail: { items },
      });
    }
    return { ok: true, updated, skipped };
  },
});
