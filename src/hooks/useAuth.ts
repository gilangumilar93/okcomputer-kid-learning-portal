import { useEffect, useState } from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { trpc } from "@/providers/trpc-client";
import { firebaseAuth } from "@/lib/firebase";
import {
  getLocalDemoUser,
  isLocalDemoEnabled,
  LOCAL_DEMO_SESSION_EVENT,
} from "@/lib/local-demo";

export function useAuth() {
  const localDemo = isLocalDemoEnabled();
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
        setFirebaseUser(user);
        setAuthReady(true);
      },
      () => {
        setFirebaseUser(null);
        setAuthReady(true);
      },
    );
  }, [localDemo]);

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
    user: localDemo ? demoUser : query.data,
    isLoading: localDemo ? false : !authReady || query.isLoading,
    isAuthenticated: localDemo ? !!demoUser : !!query.data && !query.error,
  };
}
