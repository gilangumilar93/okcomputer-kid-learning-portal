import { useContext, useEffect, useState } from "react";
import { trpc } from "@/providers/trpc-client";
import { AccountContext } from "@/providers/account-context";
import {
  getLocalDemoUser,
  isLocalDemoEnabled,
  LOCAL_DEMO_SESSION_EVENT,
} from "@/lib/local-demo";

export function useAuth() {
  const localDemo = isLocalDemoEnabled();
  const firebaseUser = useContext(AccountContext);
  const query = trpc.auth.me.useQuery(undefined, {
    retry: false,
    enabled: !localDemo && !!firebaseUser,
  });
  const [demoUser, setDemoUser] = useState(getLocalDemoUser);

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

  const user = localDemo ? demoUser : firebaseUser && !query.error ? query.data : null;

  return {
    user,
    isLoading: !localDemo && !!firebaseUser && query.isLoading,
    isAuthenticated: !!user,
  };
}
