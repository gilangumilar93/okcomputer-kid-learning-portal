import { getRequestListener } from "@hono/node-server";
import app from "../server/app.js";

const ROUTE_PARAMETER = "__ok_trpc_path";
const TRPC_PATH = /^\/api\/trpc\/([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*(?:,[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*)*)$/;

export function handleVercelTrpc(request: Request) {
  const url = new URL(request.url);

  // A Vercel rewrite can pass the original path or the destination and
  // captured procedure. Convert either form to the same tRPC request.
  const original = TRPC_PATH.exec(url.pathname)?.[1];
  const forwarded = url.pathname === "/api/trpc"
    ? url.searchParams.get(ROUTE_PARAMETER)
    : null;
  const path = original ?? forwarded;
  if (!path || !TRPC_PATH.test(`/api/trpc/${path}`)) {
    return Response.json({ error: "Not Found" }, { status: 404 });
  }

  url.pathname = `/api/trpc/${path}`;
  url.searchParams.delete(ROUTE_PARAMETER);
  return app.fetch(new Request(url, request));
}

export default getRequestListener(handleVercelTrpc);
