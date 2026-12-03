import { count } from "drizzle-orm";
import { kids, lessons, users } from "../../db/schema.js";
import { getDb } from "./connection.js";

export async function getAdminSummary() {
  const db = getDb();
  const [[userStats], [kidStats], [lessonStats]] = await Promise.all([
    db.select({ totalUsers: count() }).from(users),
    db.select({ totalKids: count() }).from(kids),
    db.select({ totalLessons: count() }).from(lessons),
  ]);

  return {
    totalUsers: Number(userStats?.totalUsers ?? 0),
    totalKids: Number(kidStats?.totalKids ?? 0),
    totalLessons: Number(lessonStats?.totalLessons ?? 0),
  };
}
