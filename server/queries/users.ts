import { eq } from "drizzle-orm";
import { env } from "../lib/env";
import { users } from "@db/schema";
import { getDb } from "./connection";

type UpsertUserInput = {
  subject: string;
  name: string;
  avatar: string;
  email: string;
  emailVerified: boolean;
  lastSignInAt: Date;
};

export async function findUserBySubject(subject: string) {
  const [user] = await getDb()
    .select()
    .from(users)
    .where(eq(users.unionId, subject))
    .limit(1);

  return user;
}

export async function upsertUser(input: UpsertUserInput) {
  const isOwner =
    input.emailVerified &&
    input.email.trim().toLowerCase() === env.ownerEmail;
  const user = {
    unionId: input.subject,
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
