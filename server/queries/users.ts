import { eq } from "drizzle-orm";
import { env } from "../lib/env.js";
import { users } from "../../db/schema.js";
import { getDb } from "./connection.js";

export type UpsertUserInput = {
  firebaseUid: string;
  name: string;
  avatar: string;
  lastSignInAt: Date;
};

export async function findUserByFirebaseUid(firebaseUid: string) {
  const [user] = await getDb()
    .select()
    .from(users)
    .where(eq(users.firebaseUid, firebaseUid))
    .limit(1);

  return user;
}

export async function upsertUser(input: UpsertUserInput) {
  const isOwner = input.firebaseUid === env.ownerFirebaseUid;
  const user = {
    firebaseUid: input.firebaseUid,
    name: input.name,
    avatar: input.avatar,
    lastSignInAt: input.lastSignInAt,
  };
  const updates: Partial<typeof users.$inferInsert> = {
    name: input.name,
    avatar: input.avatar,
    lastSignInAt: input.lastSignInAt,
  };

  // Preserve an existing admin role; only promote the configured owner here.
  if (isOwner) updates.role = "admin";

  await getDb()
    .insert(users)
    .values({ ...user, role: isOwner ? "admin" : "parent" })
    .onDuplicateKeyUpdate({ set: updates });
}
