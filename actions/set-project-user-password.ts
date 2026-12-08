import { getDbExec } from "@agent-native/core/db";
import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { randomBytes, scrypt } from "node:crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { recordChange } from "../server/change-log.js";

// Sign-in credentials live in the auth layer, not in project_users: the
// password is stored on the "account" row as `salt:key`, both hex, from scrypt
// with the parameters below. Writing the same shape keeps the normal sign-in
// path working without touching any other column.
const SCRYPT_PARAMS = {
  N: 16384,
  r: 16,
  p: 1,
  dkLen: 64,
  maxmem: 128 * 16384 * 16 * 2,
};

function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16).toString("hex");
    scrypt(
      password.normalize("NFKC"),
      salt,
      SCRYPT_PARAMS.dkLen,
      {
        N: SCRYPT_PARAMS.N,
        r: SCRYPT_PARAMS.r,
        p: SCRYPT_PARAMS.p,
        maxmem: SCRYPT_PARAMS.maxmem,
      },
      (error, key) => {
        if (error) reject(error);
        else resolve(`${salt}:${key.toString("hex")}`);
      },
    );
  });
}

export default defineAction({
  description:
    "Set a new sign-in password for an existing Supervisor or Viewer account.",
  schema: z.object({
    username: z
      .string()
      .trim()
      .min(3)
      .max(32)
      .regex(/^[a-zA-Z0-9._-]+$/),
    password: z.string().min(12).max(128),
  }),
  requiresAuth: true,
  run: async ({ username, password }) => {
    const managerEmail = getRequestUserEmail();
    if (!managerEmail) fail("Authentication required", { statusCode: 401 });

    const db = getDb();
    const [manager] = await db
      .select({
        role: schema.projectUsers.role,
        active: schema.projectUsers.active,
      })
      .from(schema.projectUsers)
      .where(eq(schema.projectUsers.email, managerEmail))
      .limit(1);
    if (!manager?.active || manager.role !== "Site Manager")
      fail("Only the Site Manager can manage accounts", { statusCode: 403 });

    const [target] = await db
      .select({
        email: schema.projectUsers.email,
        role: schema.projectUsers.role,
      })
      .from(schema.projectUsers)
      .where(eq(schema.projectUsers.username, username.toLowerCase()))
      .limit(1);
    if (!target) fail("User not found", { statusCode: 404 });
    if (target.role === "Site Manager")
      fail("Site Manager passwords cannot be changed here", {
        statusCode: 403,
      });

    const hashed = await hashPassword(password);
    const exec = getDbExec();
    const users = await exec.execute({
      sql: 'SELECT id FROM "user" WHERE email = ?',
      args: [target.email],
    });
    const authUserId = users.rows[0]?.id;
    if (!authUserId)
      fail("This account has no sign-in record yet. Create it again from the Users form.", {
        statusCode: 409,
      });

    const updated = await exec.execute({
      sql: 'UPDATE "account" SET password = ?, updated_at = ? WHERE user_id = ? AND provider_id = ? AND account_id = ?',
      args: [hashed, new Date().toISOString(), authUserId, "credential", authUserId],
    });
    if (updated.rowsAffected !== 1)
      fail("The sign-in record for this account could not be updated", {
        statusCode: 409,
      });

    await recordChange({
      actorEmail: managerEmail,
      category: "user",
      action: "password set",
      target: username.toLowerCase(),
      summary: `Password set for ${username.toLowerCase()}`,
      detail: { username: username.toLowerCase() },
    });
    return { ok: true, username: username.toLowerCase() };
  },
});
