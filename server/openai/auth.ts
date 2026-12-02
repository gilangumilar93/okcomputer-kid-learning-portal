import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import * as jose from "jose";
import * as cookie from "cookie";
import { env } from "../lib/env";
import { getSessionCookieOptions } from "../lib/cookies";
import { OAuthState, Paths, Session } from "@contracts/constants";
import { Errors } from "@contracts/errors";
import { signSessionToken, verifySessionToken } from "./session";
import { findUserBySubject, upsertUser } from "../queries/users";
import {
  createBrowserSessionId,
  createOAuthState,
  matchesOAuthState,
} from "./oauth-state";
import type { TokenResponse } from "./types";
import {
  consumeOAuthTransaction,
  createOAuthTransaction,
} from "../queries/oauth-transactions";
import type { OAuthTransaction } from "../queries/oauth-transactions";

const OPENAI_ISSUER = "https://auth.openai.com";
const OPENAI_AUTHORIZE_URL = `${OPENAI_ISSUER}/api/accounts/authorize`;
const OPENAI_TOKEN_URL = `${OPENAI_ISSUER}/api/accounts/oauth/token`;
const OPENAI_JWKS_URL = `${OPENAI_ISSUER}/.well-known/jwks.json`;

async function exchangeAuthCode(
  code: string,
  redirectUri: string,
  codeVerifier: string,
): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: env.openaiClientId,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });
  const headers = new Headers({
    "Content-Type": "application/x-www-form-urlencoded",
    Accept: "application/json",
  });
  if (env.openaiClientSecret) {
    const encodeFormComponent = (value: string) =>
      new URLSearchParams({ value }).toString().slice("value=".length);
    const credentials = `${encodeFormComponent(env.openaiClientId)}:${encodeFormComponent(env.openaiClientSecret)}`;
    headers.set("Authorization", `Basic ${Buffer.from(credentials).toString("base64")}`);
  }

  const resp = await fetch(OPENAI_TOKEN_URL, {
    method: "POST",
    headers,
    body: body.toString(),
    signal: AbortSignal.timeout(15_000),
    redirect: "error",
  });

  if (!resp.ok) {
    throw new Error(`Token exchange failed (${resp.status})`);
  }

  return resp.json() as Promise<TokenResponse>;
}

let jwks: ReturnType<typeof jose.createRemoteJWKSet> | undefined;

function getJwks() {
  jwks ??= jose.createRemoteJWKSet(new URL(OPENAI_JWKS_URL));
  return jwks;
}

async function verifyIdToken(
  idToken: string,
  expectedNonce: string,
): Promise<{
  subject: string;
  name: string;
  avatar: string;
  email: string;
  emailVerified: boolean;
}> {
  const { payload } = await jose.jwtVerify(idToken, getJwks(), {
    issuer: OPENAI_ISSUER,
    audience: env.openaiClientId,
    requiredClaims: ["iss", "sub", "aud", "exp", "iat", "nonce"],
  });

  if (
    typeof payload.nonce !== "string" ||
    !matchesOAuthState(expectedNonce, payload.nonce)
  ) {
    throw new Error("ID token nonce did not match the sign-in request");
  }

  if (
    Array.isArray(payload.aud) &&
    payload.aud.length > 1 &&
    payload.azp !== env.openaiClientId
  ) {
    throw new Error("ID token authorized party did not match this application");
  }

  if (typeof payload.sub !== "string" || !payload.sub) {
    throw new Error("ID token subject is missing");
  }

  return {
    subject: payload.sub,
    name:
      (typeof payload.name === "string" && payload.name) ||
      (typeof payload.email === "string" && payload.email) ||
      "ChatGPT user",
    avatar: typeof payload.picture === "string" ? payload.picture : "",
    email: typeof payload.email === "string" ? payload.email : "",
    emailVerified: payload.email_verified === true,
  };
}

function getOAuthCookieOptions(headers: Headers) {
  return {
    ...getSessionCookieOptions(headers),
    path: "/api/oauth",
    sameSite: "Lax" as const,
  };
}

function clearOAuthStateCookie(c: Context) {
  setCookie(c, OAuthState.cookieName, "", {
    ...getOAuthCookieOptions(c.req.raw.headers),
    maxAge: 0,
  });
}

function getOAuthRedirectUri(c: Context) {
  return new URL(Paths.oauthCallback, env.appBaseUrl || c.req.url).toString();
}

function isOAuthConfigured() {
  return (
    env.openaiClientId.length > 0 &&
    Buffer.byteLength(env.sessionSecret, "utf8") >= 32
  );
}

export function createOAuthLoginHandler() {
  return async (c: Context) => {
    if (!isOAuthConfigured()) {
      return c.json({ error: "ChatGPT sign-in is not configured." }, 503);
    }

    const browserSessionId = createBrowserSessionId();
    const transaction = createOAuthState();
    const redirectUri = getOAuthRedirectUri(c);
    const authorizeUrl = new URL(OPENAI_AUTHORIZE_URL);
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("client_id", env.openaiClientId);
    authorizeUrl.searchParams.set("redirect_uri", redirectUri);
    authorizeUrl.searchParams.set("scope", "openid profile email");
    authorizeUrl.searchParams.set("state", transaction.state);
    authorizeUrl.searchParams.set("nonce", transaction.nonce);
    authorizeUrl.searchParams.set("code_challenge", transaction.codeChallenge);
    authorizeUrl.searchParams.set("code_challenge_method", "S256");

    await createOAuthTransaction({
      state: transaction.state,
      browserSessionId,
      codeVerifier: transaction.codeVerifier,
      nonce: transaction.nonce,
      redirectUri,
      expiresAt: new Date(Date.now() + OAuthState.maxAgeSeconds * 1000),
    });

    setCookie(c, OAuthState.cookieName, browserSessionId, {
      ...getOAuthCookieOptions(c.req.raw.headers),
      maxAge: OAuthState.maxAgeSeconds,
    });
    c.header("Cache-Control", "no-store");
    return c.redirect(authorizeUrl.toString(), 302);
  };
}

export async function authenticateRequest(headers: Headers) {
  const cookies = cookie.parse(headers.get("cookie") || "");
  const token = cookies[Session.cookieName];
  if (!token) {
    console.warn("[auth] No session cookie found in request.");
    throw Errors.forbidden("Invalid authentication token.");
  }
  const claim = await verifySessionToken(token);
  if (!claim || claim.clientId !== env.openaiClientId) {
    throw Errors.forbidden("Invalid authentication token.");
  }
  const user = await findUserBySubject(claim.subject);
  if (!user) {
    throw Errors.forbidden("User not found. Please re-login.");
  }
  return user;
}

export function createOAuthCallbackHandler() {
  return async (c: Context) => {
    const code = c.req.query("code");
    const state = c.req.query("state");
    const error = c.req.query("error");
    const cookies = cookie.parse(c.req.header("cookie") || "");
    const browserSessionId = cookies[OAuthState.cookieName];

    if (!browserSessionId || !state) {
      clearOAuthStateCookie(c);
      return c.json(
        { error: "Invalid sign-in request. Please try signing in again." },
        400,
      );
    }

    let transaction: OAuthTransaction | null;
    try {
      transaction = await consumeOAuthTransaction(state, browserSessionId);
    } catch (callbackError) {
      clearOAuthStateCookie(c);
      console.error(
        "[OpenAI OAuth] Could not read sign-in transaction",
        callbackError,
      );
      return c.json({ error: "ChatGPT sign-in could not be completed." }, 500);
    }
    clearOAuthStateCookie(c);

    if (!transaction) {
      return c.json(
        { error: "Invalid or expired sign-in request. Please try again." },
        400,
      );
    }

    if (error) {
      if (error === "access_denied") {
        return c.redirect("/login?error=cancelled", 302);
      }
      return c.json({ error: "The sign-in provider returned an error." }, 400);
    }

    if (!code) {
      return c.json({ error: "Authorization code is required." }, 400);
    }

    try {
      const tokenResp = await exchangeAuthCode(
        code,
        transaction.redirectUri,
        transaction.codeVerifier,
      );
      if (!tokenResp.id_token) {
        throw new Error("Token response did not contain an ID token");
      }
      const userProfile = await verifyIdToken(tokenResp.id_token, transaction.nonce);

      await upsertUser({
        subject: userProfile.subject,
        name: userProfile.name,
        avatar: userProfile.avatar,
        email: userProfile.email,
        emailVerified: userProfile.emailVerified,
        lastSignInAt: new Date(),
      });

      const token = await signSessionToken({
        subject: userProfile.subject,
        clientId: env.openaiClientId,
      });

      setCookie(c, Session.cookieName, token, {
        ...getSessionCookieOptions(c.req.raw.headers),
        maxAge: Session.maxAgeMs / 1000,
      });

      c.header("Cache-Control", "no-store");
      return c.redirect("/", 302);
    } catch (callbackError) {
      console.error("[OpenAI OAuth] Callback failed", callbackError);
      return c.json({ error: "ChatGPT sign-in could not be completed." }, 500);
    }
  };
}

export { exchangeAuthCode, verifyIdToken };
