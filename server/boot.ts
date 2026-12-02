import { serve } from "@hono/node-server";
import { env } from "./lib/env";
import { serveStaticFiles } from "./lib/vite";
import app from "./app";

if (env.isProduction) {
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000", 10);
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

export default app;
