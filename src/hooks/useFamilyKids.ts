import { useEffect, useState } from "react";
import { trpc } from "@/providers/trpc-client";
import {
  getLocalDemoKids,
  isLocalDemoEnabled,
  LOCAL_DEMO_KIDS_EVENT,
  type LocalDemoKid,
} from "@/lib/local-demo";

const ACTIVE_KID_KEY = "arsyila.active-kid";

function readSelectedKid(key: string) {
  if (typeof window === "undefined") return null;
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

export type FamilyKid = Pick<LocalDemoKid, "id" | "name" | "avatar" | "color">;

export function useFamilyKids(parentId: number | undefined) {
  const localDemo = isLocalDemoEnabled();
  const query = trpc.kidspark.kids.useQuery(undefined, {
    enabled: !localDemo && parentId !== undefined,
  });
  const [demoKids, setDemoKids] = useState(getLocalDemoKids);
  const selectionKey = `${ACTIVE_KID_KEY}:${parentId ?? "demo"}`;
  const [selection, setSelection] = useState(() => ({ key: selectionKey, id: readSelectedKid(selectionKey) }));
  const selectedId = selection.key === selectionKey ? selection.id : readSelectedKid(selectionKey);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === selectionKey) setSelection({ key: selectionKey, id: readSelectedKid(selectionKey) });
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [selectionKey]);

  useEffect(() => {
    if (!localDemo) return;
    const refresh = () => setDemoKids(getLocalDemoKids());
    window.addEventListener(LOCAL_DEMO_KIDS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(LOCAL_DEMO_KIDS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [localDemo]);

  const kids: FamilyKid[] = localDemo
    ? demoKids
    : (query.data ?? []).map((kid) => ({
        id: kid.id,
        name: kid.name,
        avatar: kid.avatar,
        color: kid.color,
      }));
  const activeKid = kids.find((kid) => kid.id === selectedId) ?? kids[0];

  const selectKid = (kidId: number) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(selectionKey, String(kidId));
    } catch {
      // Keep child switching available for this page even if browser storage is blocked.
    }
    setSelection({ key: selectionKey, id: kidId });
  };

  return {
    kids,
    activeKid,
    selectKid,
    isLoading: !localDemo && parentId !== undefined && query.isLoading,
    isError: !localDemo && query.isError,
  };
}
