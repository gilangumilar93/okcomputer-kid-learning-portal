import { TRPCError } from "@trpc/server";
import { ErrorMessages } from "../contracts/constants.js";
import { upsertUser } from "./queries/users.js";
import { createRouter, authedQuery, publicMutation } from "./middleware.js";

export const authRouter = createRouter({
  me: authedQuery.query(({ ctx }) => ({
    id: ctx.user.id,
    name: ctx.user.name,
    avatar: ctx.user.avatar,
    role: ctx.user.role,
  })),
  sync: publicMutation.mutation(async ({ ctx }) => {
    const identity = ctx.firebaseIdentity;
    if (!identity) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: ErrorMessages.unauthenticated,
      });
    }

    await upsertUser({
      firebaseUid: identity.uid,
      name: identity.name,
      avatar: identity.avatar,
      lastSignInAt: new Date(),
    });

    return { success: true };
  }),
});
