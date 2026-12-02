import { describe, expect, it } from "vitest";
import { createOAuthState, matchesOAuthState } from "./oauth-state";

describe("OAuth state", () => {
  it("generates a fresh URL-safe state token", () => {
    const first = createOAuthState();
    const second = createOAuthState();

    expect(first).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(second).not.toBe(first);
  });

  it("accepts only the matching non-empty state", () => {
    expect(matchesOAuthState("abc123", "abc123")).toBe(true);
    expect(matchesOAuthState("abc123", "abc124")).toBe(false);
    expect(matchesOAuthState("abc123", "short")).toBe(false);
    expect(matchesOAuthState("", "")).toBe(false);
  });
});
