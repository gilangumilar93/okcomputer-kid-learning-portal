import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

function randomValue(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function createBrowserSessionId() {
  return randomValue();
}

export function createOAuthState() {
  const codeVerifier = randomValue(64);
  const codeChallenge = createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  return {
    state: randomValue(),
    codeVerifier,
    codeChallenge,
    nonce: randomValue(),
  };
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
