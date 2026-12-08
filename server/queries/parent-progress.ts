import type { LearningMode } from "../../contracts/learning.js";
import { and, desc, eq, isNull } from "drizzle-orm";
import { lessons, parentLessonAttempts, parentLearningSettings } from "../../db/schema.js";
import { getDb } from "./connection.js";

export async function findProgressLesson(lessonId: number) {
  const [lesson] = await getDb().select({ questions: lessons.questions, curriculumKey: lessons.curriculumKey })
    .from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  return lesson;
}

export async function saveParentAttempt(
  parentId: number,
  kidId: number,
  attempt: Pick<typeof parentLessonAttempts.$inferInsert, "attemptId" | "lessonId" | "correct" | "total">,
) {
  await getDb().insert(parentLessonAttempts).values({ ...attempt, parentId, kidId })
    .onDuplicateKeyUpdate({ set: { attemptId: attempt.attemptId } });
}

export async function listParentAttempts(parentId: number, kidId: number) {
  return getDb().select({
    id: parentLessonAttempts.id,
    lessonId: parentLessonAttempts.lessonId,
    title: lessons.title,
    curriculumKey: lessons.curriculumKey,
    correct: parentLessonAttempts.correct,
    total: parentLessonAttempts.total,
    completedAt: parentLessonAttempts.completedAt,
  }).from(parentLessonAttempts)
    .leftJoin(lessons, eq(parentLessonAttempts.lessonId, lessons.id))
    .where(and(
      eq(parentLessonAttempts.parentId, parentId),
      eq(parentLessonAttempts.kidId, kidId),
    ))
    .orderBy(desc(parentLessonAttempts.completedAt), desc(parentLessonAttempts.id))
    .limit(50);
}

export async function listUnassignedParentAttempts(parentId: number) {
  return getDb().select({
    id: parentLessonAttempts.id,
    lessonId: parentLessonAttempts.lessonId,
    title: lessons.title,
    correct: parentLessonAttempts.correct,
    total: parentLessonAttempts.total,
    completedAt: parentLessonAttempts.completedAt,
  }).from(parentLessonAttempts)
    .leftJoin(lessons, eq(parentLessonAttempts.lessonId, lessons.id))
    .where(and(
      eq(parentLessonAttempts.parentId, parentId),
      isNull(parentLessonAttempts.kidId),
    ))
    .orderBy(desc(parentLessonAttempts.completedAt), desc(parentLessonAttempts.id))
    .limit(50);
}

export async function getLearningPlan(parentId: number, kidId: number) {
  const db = getDb();
  const [[settings], entries] = await Promise.all([
    db.select({ mode: parentLearningSettings.mode }).from(parentLearningSettings)
      .where(eq(parentLearningSettings.parentId, parentId)).limit(1),
    db.selectDistinct({ id: lessons.id, key: lessons.curriculumKey, subject: lessons.subject })
      .from(parentLessonAttempts).innerJoin(lessons, eq(parentLessonAttempts.lessonId, lessons.id))
      .where(and(
        eq(parentLessonAttempts.parentId, parentId),
        eq(parentLessonAttempts.kidId, kidId),
      )),
  ]);
  return { mode: settings?.mode ?? "guided", entries };
}

export async function saveLearningMode(parentId: number, mode: LearningMode) {
  await getDb().insert(parentLearningSettings).values({ parentId, mode })
    .onDuplicateKeyUpdate({ set: { mode } });
  return { saved: true };
}
