import { authRouter } from "./auth-router";
import { adminRouter } from "./admin-router";
import { kidsparkRouter } from "./kidspark-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  kidspark: kidsparkRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
