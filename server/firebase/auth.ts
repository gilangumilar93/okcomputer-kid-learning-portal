import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { Errors } from "../../contracts/errors.js";
import { env } from "../lib/env.js";

export type FirebaseIdentity = {
  uid: string;
  email: string;
  name: string;
  avatar: string;
};

function getFirebaseAdminAuth() {
  if (
    !env.firebaseProjectId ||
    !env.firebaseClientEmail ||
    !env.firebasePrivateKey
  ) {
    throw new Error("Firebase Admin credentials are not configured.");
  }

  const app =
    getApps().find((candidate) => candidate.name === "kidspark-auth") ??
    initializeApp(
      {
        credential: cert({
          projectId: env.firebaseProjectId,
          clientEmail: env.firebaseClientEmail,
          privateKey: env.firebasePrivateKey.replace(/\\n/g, "\n"),
        }),
        projectId: env.firebaseProjectId,
      },
      "kidspark-auth",
    );

  return getAuth(app);
}

export async function authenticateFirebaseRequest(
  headers: Headers,
): Promise<FirebaseIdentity | null> {
  const authorization = headers.get("authorization");
  if (!authorization) return null;

  const bearer = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!bearer) {
    throw Errors.forbidden("Invalid authentication token.");
  }

  try {
    const decoded = await getFirebaseAdminAuth().verifyIdToken(bearer[1], true);
    if (
      !decoded.uid ||
      typeof decoded.email !== "string" ||
      decoded.email_verified !== true
    ) {
      throw new Error("Firebase account must have a verified email address.");
    }

    return {
      uid: decoded.uid,
      email: decoded.email,
      name:
        typeof decoded.name === "string" && decoded.name
          ? decoded.name
          : decoded.email,
      avatar: typeof decoded.picture === "string" ? decoded.picture : "",
    };
  } catch {
    throw Errors.forbidden("Invalid or expired authentication token.");
  }
}
