import { describe, expect, it } from "vitest";
import { handleVercelTrpc } from "../api/trpc.js";

describe("Vercel tRPC adapter", () => {
  it.each([
    "/api/trpc/auth.me",
    "/api/trpc?__ok_trpc_path=auth.me",
  ])("serves the authenticated API route as JSON via %s", async (path) => {
    const response = await handleVercelTrpc(new Request(`http://localhost${path}`));
    expect(response.status).toBe(401);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toMatchObject({ error: { json: { data: { code: "UNAUTHORIZED" } } } });
  });

  it("keeps batched procedure names and the tRPC query intact", async () => {
    const response = await handleVercelTrpc(
      new Request("http://localhost/api/trpc?__ok_trpc_path=auth.me%2Cauth.me&batch=1"),
    );
    const body = await response.json();
    const unauthorized = { error: { json: { data: { code: "UNAUTHORIZED" } } } };
    expect(body).toMatchObject([unauthorized, unauthorized]);
  });

  it("keeps the body and returns JSON for a rewritten auth mutation", async () => {
    const response = await handleVercelTrpc(
      new Request("http://localhost/api/trpc?__ok_trpc_path=auth.sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(null),
      }),
    );
    expect(response.status).toBe(401);
    expect(response.headers.get("content-type")).toContain("application/json");
  });

  it("rejects missing and invalid procedure names", async () => {
    const response = await handleVercelTrpc(
      new Request("http://localhost/api/trpc?__ok_trpc_path=..%2Flogin"),
    );
    expect(response.status).toBe(404);
  });
});
