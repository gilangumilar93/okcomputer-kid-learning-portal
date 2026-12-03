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
  firebaseProjectId: required("FIREBASE_PROJECT_ID"),
  firebaseClientEmail: required("FIREBASE_CLIENT_EMAIL"),
  firebasePrivateKey: required("FIREBASE_PRIVATE_KEY"),
  ownerFirebaseUid: required("OWNER_FIREBASE_UID"),
  databaseUrl: required("DATABASE_URL"),
  isProduction: process.env.NODE_ENV === "production",
  isLocalDemoPreview,
};
