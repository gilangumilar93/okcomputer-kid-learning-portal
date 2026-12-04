import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { clearSessionCacheOnIdentityChange } from "./auth-session-cache";

const createQueryClient = () => new QueryClient();

describe("Firebase identity cache boundary", () => {
  it("clears private query and mutation caches after a cross-tab sign-out", () => {
    const queryClient = createQueryClient();
    queryClient.setQueryData(["auth", "me"], { id: 1, name: "Parent A" });
    queryClient.setQueryData(["kidspark", "parentHistory", { parentId: 1 }], ["A progress"]);
    queryClient.getMutationCache().build(queryClient, { mutationFn: async () => true });

    clearSessionCacheOnIdentityChange(queryClient);

    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    expect(queryClient.getMutationCache().getAll()).toHaveLength(0);
  });

  it("keeps only parent B's profile and progress after switching from A to B", () => {
    const queryClient = createQueryClient();
    const profileKey = ["auth", "me"];
    const progressKey = ["kidspark", "parentHistory", { parentId: 1 }];
    queryClient.setQueryData(profileKey, { id: 1, name: "Parent A" });
    queryClient.setQueryData(progressKey, ["A progress"]);

    clearSessionCacheOnIdentityChange(queryClient);
    queryClient.setQueryData(profileKey, { id: 2, name: "Parent B" });
    queryClient.setQueryData(["kidspark", "parentHistory", { parentId: 2 }], ["B progress"]);

    expect(queryClient.getQueryData(profileKey)).toEqual({ id: 2, name: "Parent B" });
    expect(queryClient.getQueryData(["kidspark", "parentHistory", { parentId: 1 }])).toBeUndefined();
    expect(queryClient.getQueryData(["kidspark", "parentHistory", { parentId: 2 }])).toEqual(["B progress"]);
  });

  it("does not let a late response from parent A repopulate the cache after switching to B", async () => {
    const queryClient = createQueryClient();
    const profileKey = ["auth", "me"];
    let resolveParentA!: (value: { id: number; name: string }) => void;
    let markParentAStarted!: () => void;
    const parentAStarted = new Promise<void>((resolve) => {
      markParentAStarted = resolve;
    });
    const responseA = queryClient.fetchQuery({
      queryKey: profileKey,
      queryFn: () => new Promise<{ id: number; name: string }>((resolve) => {
        resolveParentA = resolve;
        markParentAStarted();
      }),
    }).catch(() => undefined);

    await parentAStarted;
    clearSessionCacheOnIdentityChange(queryClient);
    const parentB = { id: 2, name: "Parent B" };
    await queryClient.fetchQuery({ queryKey: profileKey, queryFn: async () => parentB });
    resolveParentA({ id: 1, name: "Parent A" });
    await responseA;

    expect(queryClient.getQueryData(profileKey)).toEqual(parentB);
  });
});

