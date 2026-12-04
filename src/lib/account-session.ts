import { QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "../../server/router";

export type AccountIdentity = {
  uid: string;
  getIdToken(forceRefresh?: boolean): Promise<string>;
};

export function createAccountClient(
  user: AccountIdentity | null,
  currentUser: () => AccountIdentity | null,
) {
  return createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        url: "/api/trpc",
        transformer: superjson,
        headers: async () => {
          if (!user) return {};
          const assertCurrent = () => {
            if (currentUser() !== user) throw new Error("Account changed");
          };
          assertCurrent();
          const token = await user.getIdToken();
          assertCurrent();
          return { Authorization: `Bearer ${token}` };
        },
      }),
    ],
  });
}

export function createAccountSession(
  user: AccountIdentity | null,
  currentUser: () => AccountIdentity | null,
) {
  return {
    user,
    queryClient: new QueryClient(),
    trpcClient: createAccountClient(user, currentUser),
  };
}

export function advanceAccountSession(
  session: ReturnType<typeof createAccountSession> | undefined,
  user: AccountIdentity | null,
  currentUser: () => AccountIdentity | null,
) {
  return session && session.user === user
    ? session
    : createAccountSession(user, currentUser);
}
