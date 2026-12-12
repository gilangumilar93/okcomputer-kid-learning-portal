import { describe, expect, it, vi } from "vitest";
import { advanceAccountSession, type AccountIdentity } from "./account-session";

const parent = (uid: string): AccountIdentity => ({
  uid,
  getIdToken: async () => `test-${uid}`,
});

const profileKey = ["auth", "me"];
const progressKey = ["parent", "progress"];

describe("account-scoped Arsyila clients", () => {
  it("starts with empty profile, progress and mutation caches after sign-out", () => {
    const a = parent("a");
    let active: AccountIdentity | null = a;
    const currentUser = () => active;
    const before = advanceAccountSession(undefined, a, currentUser);
    before.queryClient.setQueryData(profileKey, { name: "Parent A" });
    before.queryClient.setQueryData(progressKey, { stars: 3 });
    before.queryClient.getMutationCache().build(before.queryClient, {
      mutationKey: ["save", "progress"],
    });

    active = null;
    const signedOut = advanceAccountSession(before, null, currentUser);
    expect(signedOut.user).toBeNull();
    expect(signedOut.queryClient.getQueryData(profileKey)).toBeUndefined();
    expect(signedOut.queryClient.getQueryData(progressKey)).toBeUndefined();
    expect(signedOut.queryClient.getMutationCache().getAll()).toHaveLength(0);
    expect(advanceAccountSession(signedOut, a, currentUser).queryClient)
      .not.toBe(before.queryClient);
  });

  it("never merges a late response for A into B's cache", async () => {
    const a = parent("a");
    const b = parent("b");
    let active = a;
    const currentUser = () => active;
    const before = advanceAccountSession(undefined, a, currentUser);
    let finish!: (value: { stars: number }) => void;
    const pending = before.queryClient.fetchQuery({
      queryKey: progressKey,
      queryFn: () => new Promise<{ stars: number }>((resolve) => { finish = resolve; }),
    });
    active = b;
    const after = advanceAccountSession(before, b, currentUser);
    expect(after.queryClient.getQueryData(progressKey)).toBeUndefined();
    after.queryClient.setQueryData(progressKey, { stars: 1 });
    finish({ stars: 3 });
    await pending;
    expect(after.queryClient.getQueryData(progressKey)).toEqual({ stars: 1 });
    expect(advanceAccountSession(after, b, currentUser)).toBe(after);
  });

  it("does not issue a retired account's request after a switch during token retrieval", async () => {
    let resolveToken!: (token: string) => void;
    let tokenStarted!: () => void;
    const started = new Promise<void>((resolve) => { tokenStarted = resolve; });
    const a = {
      uid: "a",
      getIdToken: () => new Promise<string>((resolve) => {
        resolveToken = resolve;
        tokenStarted();
      }),
    };
    let active: AccountIdentity = a;
    const before = advanceAccountSession(undefined, a, () => active);
    const fetch = vi.spyOn(globalThis, "fetch");
    try {
      const request = before.trpcClient.auth.me.query();
      const result = expect(request).rejects.toThrow("Account changed");
      await started;
      active = parent("b");
      resolveToken("test-a");
      await result;
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      fetch.mockRestore();
    }
  });
});
