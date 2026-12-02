import { adminQuery, createRouter } from "./middleware";
import { getAdminSummary } from "./queries/admin";

export const adminRouter = createRouter({
  summary: adminQuery.query(() => getAdminSummary()),
});
