import { desc, eq } from "drizzle-orm";
import { lessons, parentLessonAttempts } from "../../db/schema.js";
import { getDb } from "./connection.js";

export async function findProgressLesson(lessonId: number) {
  const [lesson] = await getDb().select({ questions: lessons.questions })
    .from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  return lesson;
}

export async function saveParentAttempt(
  parentId: number,
  attempt: Pick<typeof parentLessonAttempts.$inferInsert, "attemptId" | "lessonId" | "correct" | "total">,
) {
  await getDb().insert(parentLessonAttempts).values({ ...attempt, parentId })
    .onDuplicateKeyUpdate({ set: { attemptId: attempt.attemptId } });
}

export async function listParentAttempts(parentId: number) {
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
    .where(eq(parentLessonAttempts.parentId, parentId))
    .orderBy(desc(parentLessonAttempts.completedAt), desc(parentLessonAttempts.id))
    .limit(50);
}
