import { adminQuery, createRouter } from "./middleware.js";
import { getAdminSummary } from "./queries/admin.js";

export const adminRouter = createRouter({
  summary: adminQuery.query(() => getAdminSummary()),
});
