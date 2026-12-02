import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import * as jose from "jose";
import * as cookie from "cookie";
import { env } from "../lib/env";
import { getSessionCookieOptions } from "../lib/cookies";
import { OAuthState, Paths, Session } from "@contracts/constants";
import { Errors } from "@contracts/errors";
import { signSessionToken, verifySessionToken } from "./session";
import { users as kimiUsers } from "./platform";
import { findUserByUnionId, upsertUser } from "../queries/users";
import { createOAuthState, matchesOAuthState } from "./oauth-state";
import type { TokenResponse } from "./types";

async function exchangeAuthCode(
  code: string,
  redirectUri: string,
): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: env.appId,
    redirect_uri: redirectUri,
    client_secret: env.appSecret,
  });

  const resp = await fetch(new URL("/api/oauth/token", env.kimiAuthUrl), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Token exchange failed (${resp.status}): ${text}`);
  }

  return resp.json() as Promise<TokenResponse>;
}

let jwks: ReturnType<typeof jose.createRemoteJWKSet> | undefined;

function getJwks() {
  jwks ??= jose.createRemoteJWKSet(
    new URL("/api/.well-known/jwks.json", env.kimiAuthUrl),
  );
  return jwks;
}

async function verifyAccessToken(
  accessToken: string,
): Promise<{ userId: string; clientId: string }> {
  const { payload } = await jose.jwtVerify(accessToken, getJwks());
  const userId = payload.user_id as string;
  const clientId = payload.client_id as string;
  if (!userId) {
    throw new Error("user_id missing from access token");
  }
  if (clientId !== env.appId) {
    throw new Error("client_id does not match this application");
  }
  return { userId, clientId };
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

export function createOAuthLoginHandler() {
  return async (c: Context) => {
    const state = createOAuthState();
    const redirectUri = getOAuthRedirectUri(c);
    const authorizeUrl = new URL("/api/oauth/authorize", env.kimiAuthUrl);
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("client_id", env.appId);
    authorizeUrl.searchParams.set("redirect_uri", redirectUri);
    authorizeUrl.searchParams.set("state", state);

    setCookie(c, OAuthState.cookieName, state, {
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
  if (!claim || claim.clientId !== env.appId) {
    throw Errors.forbidden("Invalid authentication token.");
  }
  const user = await findUserByUnionId(claim.unionId);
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
    const expectedState = cookies[OAuthState.cookieName];

    if (!expectedState || !state || !matchesOAuthState(expectedState, state)) {
      clearOAuthStateCookie(c);
      return c.json(
        { error: "Invalid OAuth state. Please try signing in again." },
        400,
      );
    }
    clearOAuthStateCookie(c);

    if (error) {
      if (error === "access_denied") {
        return c.redirect("/", 302);
      }
      return c.json({ error: "OAuth provider returned an error." }, 400);
    }

    if (!code) {
      return c.json({ error: "Authorization code is required." }, 400);
    }

    try {
      const redirectUri = getOAuthRedirectUri(c);
      const tokenResp = await exchangeAuthCode(code, redirectUri);
      const { userId } = await verifyAccessToken(tokenResp.access_token);
      const userProfile = await kimiUsers.getProfile(tokenResp.access_token);
      if (!userProfile) {
        throw new Error("Failed to fetch user profile from Kimi Open");
      }

      await upsertUser({
        unionId: userId,
        name: userProfile.name,
        avatar: userProfile.avatar_url,
        lastSignInAt: new Date(),
      });

      const token = await signSessionToken({
        unionId: userId,
        clientId: env.appId,
      });

      const cookieOpts = getSessionCookieOptions(c.req.raw.headers);
      setCookie(c, Session.cookieName, token, {
        ...cookieOpts,
        maxAge: Session.maxAgeMs / 1000,
      });

      return c.redirect("/", 302);
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      return c.json({ error: "OAuth callback failed" }, 500);
    }
  };
}

export { exchangeAuthCode, verifyAccessToken };
