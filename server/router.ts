import { authRouter } from "./auth-router.js";
import { adminRouter } from "./admin-router.js";
import { kidsparkRouter } from "./kidspark-router.js";
import { createRouter, publicQuery } from "./middleware.js";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  kidspark: kidsparkRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
