import { describe, expect, it } from "vitest";
import {
  createBrowserSessionId,
  createOAuthState,
  matchesOAuthState,
} from "./oauth-state";

describe("OAuth state", () => {
  it("generates a fresh URL-safe state token", () => {
    const first = createOAuthState();
    const second = createOAuthState();

    expect(first.state).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(second.state).not.toBe(first.state);
    expect(first.codeVerifier).toMatch(/^[A-Za-z0-9_-]{86}$/);
    expect(first.codeChallenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(first.nonce).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(createBrowserSessionId()).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("accepts only the matching non-empty state", () => {
    expect(matchesOAuthState("abc123", "abc123")).toBe(true);
    expect(matchesOAuthState("abc123", "abc124")).toBe(false);
    expect(matchesOAuthState("abc123", "short")).toBe(false);
    expect(matchesOAuthState("", "")).toBe(false);
  });
});
