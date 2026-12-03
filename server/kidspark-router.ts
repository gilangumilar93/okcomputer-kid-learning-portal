import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createRouter, authedQuery } from "./middleware.js";
import {
  createKid,
  deleteKid,
  getKidProgress,
  getParentStats,
  listKids,
  listLessons,
  recordProgress,
} from "./queries/kidspark.js";

import { findProgressLesson, listParentAttempts, saveParentAttempt } from "./queries/parent-progress.js";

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

  // The input scopes the client cache; authorization comes from the verified session.
  parentHistory: authedQuery
    .input(z.object({ parentId: z.number().int().positive() }))
    .query(({ ctx, input }) => {
      if (ctx.user.id !== input.parentId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Progress is private to this account." });
      }
      return listParentAttempts(ctx.user.id);
    }),

  completeParentLesson: authedQuery
    .input(z.object({
      attemptId: z.string().uuid(),
      lessonId: z.number().int().positive(),
      answers: z.array(z.number().int().nonnegative()).min(1).max(100),
    }))
    .mutation(async ({ ctx, input }) => {
      const lesson = await findProgressLesson(input.lessonId);
      if (!lesson) throw new TRPCError({ code: "NOT_FOUND", message: "Lesson not found." });

      const questions = lesson.questions;
      if (!questions || questions.length !== input.answers.length ||
          input.answers.some((answer, i) => answer >= questions[i].options.length)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Complete all lesson questions before saving." });
      }

      const correct = input.answers.filter((answer, i) => answer === questions[i].answer).length;
      await saveParentAttempt(ctx.user.id, {
        attemptId: input.attemptId, lessonId: input.lessonId, correct, total: questions.length,
      });
      return { saved: true };
    }),

  // Parent dashboard
  parentStats: authedQuery.query(({ ctx }) => getParentStats(ctx.user.id)),
});
