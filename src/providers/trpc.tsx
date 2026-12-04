import { QueryClientProvider } from "@tanstack/react-query";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState, type ReactNode } from "react";
import { advanceAccountSession } from "@/lib/account-session";
import { firebaseAuth } from "@/lib/firebase";
import { isLocalDemoEnabled } from "@/lib/local-demo";
import { AccountContext } from "./account-context";
import { trpc } from "./trpc-client";

const currentUser = () => firebaseAuth?.currentUser ?? null;
const initialAccountScope = () => ({
  session: isLocalDemoEnabled() || !firebaseAuth
    ? advanceAccountSession(undefined, null, currentUser)
    : undefined,
  generation: 0,
});

export function TRPCProvider({ children }: { children: ReactNode }) {
  const [{ session, generation }, setScope] = useState(initialAccountScope);

  useEffect(() => {
    const auth = firebaseAuth;
    if (!auth || isLocalDemoEnabled()) return;
    const changeUser = (user: ReturnType<typeof currentUser>) => {
      setScope((previous) => {
        const next = advanceAccountSession(previous.session, user, currentUser);
        return next === previous.session
          ? previous
          : { session: next, generation: previous.generation + 1 };
      });
    };
    return onAuthStateChanged(auth, changeUser, () => changeUser(null));
  }, []);

  useEffect(() => {
    if (!session) return;
    return () => {
      // Clear only the retired cache; a late response cannot populate the new one.
      session.queryClient.clear();
    };
  }, [session]);

  if (!session) return <p role="status">Loading…</p>;

  return (
    <AccountContext.Provider key={generation} value={session.user}>
      <trpc.Provider client={session.trpcClient} queryClient={session.queryClient}>
        <QueryClientProvider client={session.queryClient}>{children}</QueryClientProvider>
      </trpc.Provider>
    </AccountContext.Provider>
  );
}
