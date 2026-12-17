import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { recordChange } from "../server/change-log.js";

const TYPES = ["Water Spray", "FM-200", "CO2"] as const;

export default defineAction({
  description:
    "Set which firefighting systems a building has (Water Spray, FM-200, CO2) and a comment with the exact location. Site Manager (full edit) or Supervisor (progress values and Hold status only). Alarm data is not changed.",
  schema: z.object({
    buildingId: z.string().min(1),
    types: z.array(z.enum(TYPES)).max(3),
    comment: z.string().max(2000),
    progress: z.array(z.number().min(0).max(100)).length(4).optional(),
    status: z.enum(["", "Hold", "Delayed", "Removed from scope"]).optional(),
    reason: z.string().max(500).optional(),
    units: z
      .array(
        z.object({
          id: z.string().min(1).max(64),
          type: z.enum(TYPES),
          name: z.string().min(1).max(200),
          weight: z.number().min(0).max(100000),
          progress: z.array(z.number().min(0).max(100)).length(4),
        }),
      )
      .max(60)
      .optional(),
  }),
  requiresAuth: true,
  run: async ({
    buildingId,
    types,
    comment,
    progress,
    status,
    reason,
    units,
  }) => {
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
    const isManager = user?.role === "Site Manager";
    if (!user || (!isManager && user.role !== "Supervisor"))
      fail("Only the Site Manager or a Supervisor can edit firefighting", {
        statusCode: 403,
      });
    const [building] = await db
      .select({ notes: schema.buildings.notes })
      .from(schema.buildings)
      .where(eq(schema.buildings.id, buildingId))
      .limit(1);
    if (!building) fail("Building not found", { statusCode: 404 });
    const existing = building.notes ?? "";
    // notes is one JSON object shared by several features: the panel code,
    // the alarm ACTIVE/IDLE flag (notes.work) and the firefighting ACTIVE/IDLE
    // flag (notes.firefighting.work). Read it once and keep every key, so a
    // firefighting save changes only notes.firefighting.
    let notesObj: Record<string, unknown> = {};
    if (existing.trim()) {
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(existing);
      } catch {
        parsed = null;
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        fail("This building already has other notes; not overwriting", {
          statusCode: 409,
        });
      notesObj = parsed as Record<string, unknown>;
    }
    const storedFF: Record<string, unknown> =
      notesObj.firefighting &&
      typeof notesObj.firefighting === "object" &&
      !Array.isArray(notesObj.firefighting)
        ? (notesObj.firefighting as Record<string, unknown>)
        : {};
    // Keep units that the caller did not send.
    const stored = storedFF as { units?: unknown[] };
    if (!isManager) {
      // A Supervisor can only change progress values and the Hold status.
      // Systems, description and the units' names and weights stay as stored.
      const s = stored as {
        types?: any[];
        comment?: string;
        status?: string;
        reason?: string;
        units?: any[];
      };
      if (!s.types || !s.types.length)
        fail("Only the Site Manager can add firefighting", {
          statusCode: 403,
        });
      types = s.types as typeof types;
      comment = s.comment ?? "";
      // Status: a Supervisor can set Automatic or Hold. A removed building
      // stays removed.
      if (s.status === "Removed from scope") {
        status = s.status as typeof status;
        reason = s.reason ?? "";
      } else {
        if (status === "Removed from scope")
          fail("Only the Site Manager can remove firefighting from scope", {
            statusCode: 403,
          });
        if (status === undefined) {
          status = (s.status ?? "") as typeof status;
          reason = s.reason ?? "";
        }
      }
      if (units) {
        const sent = units;
        units = (s.units ?? []).map((u) => {
          const n = sent.find((x) => x.id === u.id);
          return n ? { ...u, progress: n.progress } : u;
        }) as typeof units;
      }
    }
    if (status && !(reason ?? "").trim())
      fail("A reason is required for this status", { statusCode: 400 });
    const unique = TYPES.filter((type) => types.includes(type));
    const keptUnits = (units ?? (stored.units as typeof units) ?? []).filter(
      (u) => unique.includes(u.type),
    );
    const nextNotes: Record<string, unknown> = { ...notesObj };
    if (unique.length) {
      const nextFF: Record<string, unknown> = {
        ...storedFF,
        types: unique,
        comment: comment.trim(),
        progress: progress ?? storedFF.progress ?? [0, 0, 0, 0],
      };
      if (keptUnits.length) nextFF.units = keptUnits;
      else delete nextFF.units;
      if (status) {
        nextFF.status = status;
        nextFF.reason = (reason ?? "").trim();
      } else {
        delete nextFF.status;
        delete nextFF.reason;
      }
      nextNotes.firefighting = nextFF;
    } else {
      delete nextNotes.firefighting;
    }
    const notes = Object.keys(nextNotes).length
      ? JSON.stringify(nextNotes)
      : "";
    await db
      .update(schema.buildings)
      .set({ notes })
      .where(eq(schema.buildings.id, buildingId));
    await recordChange({
      actorEmail: email,
      category: "firefighting",
      action: "firefighting update",
      target: buildingId,
      summary: `Firefighting data saved${status ? ` with status ${status}` : ""}${progress ? `, progress ${progress.join("/")}` : ""}`,
      detail: { buildingId, types: unique, status: status ?? "", progress: progress ?? null },
    });
    return { ok: true, buildingId, notes };
  },
});
