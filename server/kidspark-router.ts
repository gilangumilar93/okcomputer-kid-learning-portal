import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createRouter, authedQuery } from "./middleware.js";
import {
  createKid,
  deleteKid,
  getKidProgress,
  getParentStats,
  findOwnedKid,
  listKids,
  listLessons,
  recordProgress,
} from "./queries/kidspark.js";

import { findProgressLesson, getLearningPlan, listParentAttempts, listUnassignedParentAttempts, saveLearningMode, saveParentAttempt } from "./queries/parent-progress.js";

import { isTrackedLesson, lessonAccess, MODES } from "../contracts/learning.js";
import { DIRECTIONS, robotLessonFor, solvedRobotLesson } from "../contracts/robot-path.js";

const parentScope = z.object({ parentId: z.number().int().positive() });
const childScope = parentScope.extend({ kidId: z.number().int().positive() });
const assertParentScope = (sessionId: number, parentId: number) => {
  if (sessionId !== parentId) throw new TRPCError({ code: "FORBIDDEN", message: "Progress is private to this account." });
};

async function assertKidOwned(parentId: number, kidId: number) {
  if (!await findOwnedKid(parentId, kidId)) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Child profile not found." });
  }
}

async function assertLessonAccess(parentId: number, kidId: number, curriculumKey: string | null | undefined) {
  if (!isTrackedLesson(curriculumKey)) return;
  const { mode, entries } = await getLearningPlan(parentId, kidId);
  const completedKeys = new Set(entries.flatMap(({ key }) => key ? [key] : []));
  if (!lessonAccess(curriculumKey, mode, completedKeys)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Finish the previous level first." });
  }
}

export const kidsparkRouter = createRouter({
  // Child profiles
  kids: authedQuery.query(({ ctx }) => listKids(ctx.user.id)),
  createKid: authedQuery
    .input(
      z.object({
        name: z.string().min(1).max(20),
        avatar: z.string().min(1).max(8),
        color: z.string().min(1).max(64),
      }),
    )
    .mutation(({ ctx, input }) =>
      createKid({ parentId: ctx.user.id, ...input }),
    ),
  deleteKid: authedQuery
    .input(z.object({ kidId: z.number().int().positive() }))
    .mutation(({ ctx, input }) => deleteKid(ctx.user.id, input.kidId)),

  // Lessons
  lessons: authedQuery.query(() => listLessons()),
  kidProgress: authedQuery
    .input(z.object({ kidId: z.number().int().positive() }))
    .query(({ ctx, input }) => getKidProgress(ctx.user.id, input.kidId)),

  // Record lesson progress
  recordProgress: authedQuery
    .input(
      z.object({
        kidId: z.number().int().positive(),
        lessonId: z.number().int().positive(),
        correct: z.number().int().min(0),
        total: z.number().int().positive(),
        durationSec: z.number().int().min(0),
      }),
    )
    .mutation(({ ctx, input }) =>
      recordProgress({ parentId: ctx.user.id, ...input }),
    ),

  learningPlan: authedQuery.input(childScope).query(async ({ ctx, input }) => {
    assertParentScope(ctx.user.id, input.parentId);
    await assertKidOwned(ctx.user.id, input.kidId);
    return getLearningPlan(ctx.user.id, input.kidId);
  }),
  setLearningMode: authedQuery.input(z.object({ mode: z.enum(MODES) })).mutation(({ ctx, input }) =>
    saveLearningMode(ctx.user.id, input.mode),
  ),
  completeRobotPath: authedQuery.input(z.object({
    kidId: z.number().int().positive(),
    lessonId: z.number().int().positive(),
    attemptId: z.string().uuid(),
    routes: z.array(z.array(z.enum(DIRECTIONS)).max(5)).length(3),
  })).mutation(async ({ ctx, input }) => {
    await assertKidOwned(ctx.user.id, input.kidId);
    const lesson = await findProgressLesson(input.lessonId);
    const curriculumKey = lesson?.curriculumKey;
    const robot = robotLessonFor(curriculumKey);
    if (!robot || !curriculumKey) throw new TRPCError({ code: "NOT_FOUND", message: "Robot lesson not found." });
    await assertLessonAccess(ctx.user.id, input.kidId, curriculumKey);
    if (!solvedRobotLesson(input.routes, curriculumKey)) throw new TRPCError({ code: "BAD_REQUEST", message: "Reach the star in each puzzle before saving." });
    await saveParentAttempt(ctx.user.id, input.kidId, { attemptId: input.attemptId, lessonId: input.lessonId, correct: robot.puzzles.length, total: robot.puzzles.length });
    return { saved: true };
  }),
  // The input scopes the client cache; authorization comes from the verified session.
  parentHistory: authedQuery
    .input(childScope)
    .query(async ({ ctx, input }) => {
      if (ctx.user.id !== input.parentId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Progress is private to this account." });
      }
      await assertKidOwned(ctx.user.id, input.kidId);
      return listParentAttempts(ctx.user.id, input.kidId);
    }),

  unassignedHistory: authedQuery.query(({ ctx }) => listUnassignedParentAttempts(ctx.user.id)),

  completeParentLesson: authedQuery
    .input(z.object({
      kidId: z.number().int().positive(),
      attemptId: z.string().uuid(),
      lessonId: z.number().int().positive(),
      answers: z.array(z.number().int().nonnegative()).min(1).max(100),
    }))
    .mutation(async ({ ctx, input }) => {
      await assertKidOwned(ctx.user.id, input.kidId);
      const lesson = await findProgressLesson(input.lessonId);
      if (!lesson) throw new TRPCError({ code: "NOT_FOUND", message: "Lesson not found." });

      if (robotLessonFor(lesson.curriculumKey)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Complete the Robot Path puzzles before saving." });
      }
      await assertLessonAccess(ctx.user.id, input.kidId, lesson.curriculumKey);
      const questions = lesson.questions;
      if (!questions || questions.length !== input.answers.length ||
          input.answers.some((answer, i) => answer >= questions[i].options.length)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Complete all lesson questions before saving." });
      }

      const correct = input.answers.filter((answer, i) => answer === questions[i].answer).length;
      await saveParentAttempt(ctx.user.id, input.kidId, {
        attemptId: input.attemptId, lessonId: input.lessonId, correct, total: questions.length,
      });
      return { saved: true };
    }),

  // Parent dashboard
  parentStats: authedQuery.query(({ ctx }) => getParentStats(ctx.user.id)),
});
