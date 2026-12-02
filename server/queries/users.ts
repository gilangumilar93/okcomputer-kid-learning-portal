import { eq } from "drizzle-orm";
import { env } from "../lib/env";
import { users } from "@db/schema";
import { getDb } from "./connection";

type UpsertUserInput = {
  unionId: string;
  name: string;
  avatar: string;
  lastSignInAt: Date;
};

export async function findUserByUnionId(unionId: string) {
  const [user] = await getDb()
    .select()
    .from(users)
    .where(eq(users.unionId, unionId))
    .limit(1);

  return user;
}

export async function upsertUser(input: UpsertUserInput) {
  const isOwner = input.unionId === env.ownerUnionId;
  const updates: Partial<typeof users.$inferInsert> = {
    name: input.name,
    avatar: input.avatar,
    lastSignInAt: input.lastSignInAt,
  };

  // Preserve an existing admin role; only promote the configured owner here.
  if (isOwner) updates.role = "admin";

  await getDb()
    .insert(users)
    .values({ ...input, role: isOwner ? "admin" : "parent" })
    .onDuplicateKeyUpdate({ set: updates });
}
