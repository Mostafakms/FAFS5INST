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
    if (existing.trim()) {
      let ok = false;
      try {
        const parsed = JSON.parse(existing);
        ok =
          parsed &&
          typeof parsed === "object" &&
          ("firefighting" in parsed || "panel" in parsed);
      } catch {
        ok = false;
      }
      if (!ok)
        fail("This building already has other notes; not overwriting", {
          statusCode: 409,
        });
    }
    // Keep units that the caller did not send.
    let stored: { units?: unknown[] } = {};
    try {
      stored = existing.trim() ? JSON.parse(existing).firefighting ?? {} : {};
    } catch {
      stored = {};
    }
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
    let panel = "";
    try {
      const p = existing.trim() ? JSON.parse(existing).panel : "";
      panel = typeof p === "string" ? p : "";
    } catch {
      panel = "";
    }
    const panelPart = panel ? { panel } : {};
    const notes = unique.length
      ? JSON.stringify({
          ...panelPart,
          firefighting: {
            types: unique,
            comment: comment.trim(),
            progress: progress ?? [0, 0, 0, 0],
            ...(keptUnits.length ? { units: keptUnits } : {}),
            ...(status ? { status, reason: (reason ?? "").trim() } : {}),
          },
        })
      : panel
        ? JSON.stringify(panelPart)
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
