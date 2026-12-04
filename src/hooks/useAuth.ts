import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { trpc } from "@/providers/trpc-client";
import { firebaseAuth } from "@/lib/firebase";
import { clearSessionCacheOnIdentityChange } from "./auth-session-cache";
import {
  getLocalDemoUser,
  isLocalDemoEnabled,
  LOCAL_DEMO_SESSION_EVENT,
} from "@/lib/local-demo";

export function useAuth() {
  const localDemo = isLocalDemoEnabled();
  const queryClient = useQueryClient();
  // The first callback also clears data cached while this hook was unmounted.
  const identityUid = useRef<string | null | undefined>(undefined);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(
    () => firebaseAuth?.currentUser ?? null,
  );
  const [authReady, setAuthReady] = useState(
    () => localDemo || !firebaseAuth,
  );
  const query = trpc.auth.me.useQuery(undefined, {
    retry: false,
    enabled: !localDemo && authReady && !!firebaseUser,
  });
  const [demoUser, setDemoUser] = useState(getLocalDemoUser);

  useEffect(() => {
    if (localDemo) {
      return;
    }

    if (!firebaseAuth) {
      return;
    }

    return onAuthStateChanged(
      firebaseAuth,
      (user) => {
        const nextUid = user?.uid ?? null;
        if (identityUid.current !== nextUid) {
          clearSessionCacheOnIdentityChange(queryClient);
          identityUid.current = nextUid;
        }
        setFirebaseUser(user);
        setAuthReady(true);
      },
      () => {
        if (identityUid.current !== null) {
          clearSessionCacheOnIdentityChange(queryClient);
          identityUid.current = null;
        }
        setFirebaseUser(null);
        setAuthReady(true);
      },
    );
  }, [localDemo, queryClient]);

  useEffect(() => {
    if (!localDemo) return;
    const refresh = () => setDemoUser(getLocalDemoUser());
    window.addEventListener(LOCAL_DEMO_SESSION_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(LOCAL_DEMO_SESSION_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [localDemo]);

  return {
    user:
      localDemo
        ? demoUser
        : authReady && firebaseUser && query.isSuccess
          ? query.data
          : undefined,
    isLoading: localDemo ? false : !authReady || (!!firebaseUser && query.isPending),
    isAuthenticated: localDemo ? !!demoUser : authReady && !!firebaseUser && query.isSuccess && !!query.data,
  };
}

