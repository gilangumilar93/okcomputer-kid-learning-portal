import { useEffect, useState } from "react";
import { trpc } from "@/providers/trpc-client";
import {
  getLocalDemoUser,
  isLocalDemoEnabled,
  LOCAL_DEMO_SESSION_EVENT,
} from "@/lib/local-demo";

export function useAuth() {
  const localDemo = isLocalDemoEnabled();
  const query = trpc.auth.me.useQuery(undefined, {
    retry: false,
    enabled: !localDemo,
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

  return {
    user: localDemo ? demoUser : query.data,
    isLoading: localDemo ? false : query.isLoading,
    isAuthenticated: localDemo ? !!demoUser : !!query.data && !query.error,
  };
}
