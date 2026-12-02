export const Session = {
  cookieName: "session",
  maxAgeMs: 30 * 24 * 60 * 60 * 1000,
};

export const OAuthState = {
  cookieName: "oauth_login_session",
  maxAgeSeconds: 10 * 60,
};

export const Paths = {
  oauthLogin: "/api/oauth/login",
  oauthCallback: "/api/oauth/callback",
};

export const ErrorMessages = {
  unauthenticated: "Please log in to continue.",
  insufficientRole: "You do not have permission to perform this action.",
};
