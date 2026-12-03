import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { User } from "../db/schema.js";
import { findUserByFirebaseUid } from "./queries/users.js";
import {
  authenticateFirebaseRequest,
  type FirebaseIdentity,
} from "./firebase/auth.js";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: User;
  firebaseIdentity?: FirebaseIdentity;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };
  try {
    const identity = await authenticateFirebaseRequest(opts.req.headers);
    if (identity) {
      ctx.firebaseIdentity = identity;
      ctx.user = await findUserByFirebaseUid(identity.uid);
    }
  } catch {
    // Authentication is optional here
  }
  return ctx;
}
