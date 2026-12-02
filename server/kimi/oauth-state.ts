import { randomBytes, timingSafeEqual } from "node:crypto";

export function createOAuthState() {
  return randomBytes(32).toString("base64url");
}

export function matchesOAuthState(expected: string, received: string) {
  const expectedBytes = Buffer.from(expected, "utf8");
  const receivedBytes = Buffer.from(received, "utf8");
  return (
    expectedBytes.length === receivedBytes.length &&
    expectedBytes.length > 0 &&
    timingSafeEqual(expectedBytes, receivedBytes)
  );
}
