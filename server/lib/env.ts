import "dotenv/config";

const isLocalDemoPreview =
  process.env.VERCEL_ENV === "preview" &&
  process.env.VITE_LOCAL_DEMO === "true";

function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production" && !isLocalDemoPreview) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

export const env = {
  openaiClientId: required("OPENAI_CLIENT_ID"),
  openaiClientSecret: process.env.OPENAI_CLIENT_SECRET ?? "",
  sessionSecret: required("SESSION_SECRET"),
  appBaseUrl: required("APP_BASE_URL"),
  isProduction: process.env.NODE_ENV === "production",
  isLocalDemoPreview,
  databaseUrl: required("DATABASE_URL"),
  ownerEmail: required("OWNER_EMAIL").trim().toLowerCase(),
};

if (
  env.isProduction &&
  !env.isLocalDemoPreview &&
  Buffer.byteLength(env.sessionSecret, "utf8") < 32
) {
  throw new Error("SESSION_SECRET must contain at least 32 bytes in production.");
}
