import { useState } from "react";
import { signOut } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase";
import { endLocalDemoSession, isLocalDemoEnabled } from "@/lib/local-demo";

export function useLogout() {
  const [isPending, setIsPending] = useState(false);

  const logout = async () => {
    setIsPending(true);
    try {
      if (isLocalDemoEnabled()) {
        endLocalDemoSession();
      } else if (firebaseAuth) {
        await signOut(firebaseAuth);
      }
      window.location.assign("/login");
    } finally {
      setIsPending(false);
    }
  };

  return { logout, isPending };
}
