import { TRPCError } from "@trpc/server";
import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import { kids, lessons, parentLessonAttempts, progress } from "../../db/schema.js";
import { parentGuideFor } from "./curriculum.js";
import { getDb } from "./connection.js";

type NewKid = {
  parentId: number;
  name: string;
  avatar: string;
  color: string;
};

type NewProgress = {
  parentId: number;
  kidId: number;
  lessonId: number;
  correct: number;
  total: number;
  durationSec: number;
};

export async function findOwnedKid(parentId: number, kidId: number) {
  const [kid] = await getDb()
    .select({ id: kids.id })
    .from(kids)
    .where(and(eq(kids.id, kidId), eq(kids.parentId, parentId)))
    .limit(1);

  return kid;
}

export async function listKids(parentId: number) {
  return getDb()
    .select()
    .from(kids)
    .where(eq(kids.parentId, parentId))
    .orderBy(asc(kids.createdAt), asc(kids.id));
}

export async function createKid(input: NewKid) {
  const [created] = await getDb().insert(kids).values(input).$returningId();
  return created;
}

export async function deleteKid(parentId: number, kidId: number) {
  const kid = await findOwnedKid(parentId, kidId);
  if (!kid) return { success: false };

  // The schema has no database-level cascade, so remove progress explicitly.
  await getDb().delete(progress).where(eq(progress.kidId, kidId));
  await getDb().delete(parentLessonAttempts).where(and(
    eq(parentLessonAttempts.parentId, parentId),
    eq(parentLessonAttempts.kidId, kidId),
  ));
  await getDb()
    .delete(kids)
    .where(and(eq(kids.id, kidId), eq(kids.parentId, parentId)));

  return { success: true };
}

export async function listLessons() {
  const rows = await getDb()
    .select()
    .from(lessons)
    .orderBy(asc(lessons.sortOrder), asc(lessons.id));
  return rows.map(lesson => ({ ...lesson, guide: parentGuideFor(lesson.curriculumKey) }));
}

export async function getKidProgress(parentId: number, kidId: number) {
  const kid = await findOwnedKid(parentId, kidId);
  if (!kid) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Child not found." });
  }

  return getDb()
    .select({
      id: progress.id,
      lessonId: lessons.id,
      lessonTitle: lessons.title,
      subject: lessons.subject,
      correct: progress.correct,
      total: progress.total,
      durationSec: progress.durationSec,
      completedAt: progress.completedAt,
    })
    .from(progress)
    .innerJoin(lessons, eq(progress.lessonId, lessons.id))
    .where(eq(progress.kidId, kidId))
    .orderBy(desc(progress.completedAt));
}

export async function recordProgress(input: NewProgress) {
  const kid = await findOwnedKid(input.parentId, input.kidId);
  if (!kid) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Child not found." });
  }

  const [lesson] = await getDb()
    .select({ id: lessons.id })
    .from(lessons)
    .where(eq(lessons.id, input.lessonId))
    .limit(1);
  if (!lesson) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Lesson not found." });
  }

  const [created] = await getDb()
    .insert(progress)
    .values({
      kidId: input.kidId,
      lessonId: input.lessonId,
      correct: input.correct,
      total: input.total,
      durationSec: input.durationSec,
    })
    .$returningId();

  return created;
}

export async function getParentStats(parentId: number) {
  const db = getDb();
  const [kidStats] = await db
    .select({ totalKids: count() })
    .from(kids)
    .where(eq(kids.parentId, parentId));

  const [progressStats] = await db
    .select({
      totalLessons: count(),
      avgScore: sql<number>`coalesce(avg(${progress.correct} / nullif(${progress.total}, 0) * 100), 0)`,
    })
    .from(progress)
    .innerJoin(kids, eq(progress.kidId, kids.id))
    .where(eq(kids.parentId, parentId));

  return {
    totalKids: Number(kidStats?.totalKids ?? 0),
    totalLessons: Number(progressStats?.totalLessons ?? 0),
    avgScore: Math.round(Number(progressStats?.avgScore ?? 0)),
  };
}
