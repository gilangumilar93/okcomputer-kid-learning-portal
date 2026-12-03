import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./context";

const repo = vi.hoisted(() => {
  const rows = new Map<number, Map<string, unknown>>();
  return {
    rows,
    findLesson: vi.fn(async (id: number) => id === 1 ? {
      questions: [{ options: ["A", "B"], answer: 1 }, { options: ["A", "B"], answer: 0 }],
    } : undefined),
    save: vi.fn(async (parentId: number, attempt: { attemptId: string }) => {
      const history = rows.get(parentId) ?? new Map();
      if (!history.has(attempt.attemptId)) history.set(attempt.attemptId, attempt);
      rows.set(parentId, history);
    }),
    history: vi.fn(async (parentId: number) => [...(rows.get(parentId)?.values() ?? [])]),
  };
});
vi.mock("./queries/parent-progress", () => ({
  findProgressLesson: repo.findLesson,
  saveParentAttempt: repo.save,
  listParentAttempts: repo.history,
}));
vi.mock("./queries/kidspark", () => ({
  createKid: vi.fn(), deleteKid: vi.fn(), getKidProgress: vi.fn(),
  getParentStats: vi.fn(), listKids: vi.fn(), listLessons: vi.fn(), recordProgress: vi.fn(),
}));

import { kidsparkRouter } from "./kidspark-router";

const attempt = { attemptId: "26c75560-5b3b-4ac8-88c2-d894b1178b03", lessonId: 1, answers: [1, 1] };
function caller(id?: number) {
  const user = id === undefined ? undefined : { id, role: "parent" } as TrpcContext["user"];
  return kidsparkRouter.createCaller({ req: new Request("http://localhost"), resHeaders: new Headers(), user });
}

describe("parent lesson progress", () => {
  beforeEach(() => { repo.rows.clear(); vi.clearAllMocks(); });

  it("scores and saves under the signed-in parent, with separate histories", async () => {
    await expect(caller(10).completeParentLesson(attempt)).resolves.toEqual({ saved: true });
    expect(await caller(10).parentHistory({ parentId: 10 })).toEqual([
      expect.objectContaining({ lessonId: 1, correct: 1, total: 2 }),
    ]);
    expect(await caller(20).parentHistory({ parentId: 20 })).toEqual([]);
    await expect(caller(10).completeParentLesson(attempt)).resolves.toEqual({ saved: true });
    expect(await caller(10).parentHistory({ parentId: 10 })).toHaveLength(1);
  });

  it("rejects anonymous reads and writes", async () => {
    await expect(caller().parentHistory({ parentId: 10 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller().completeParentLesson(attempt)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(repo.save).not.toHaveBeenCalled();
  });

  it("rejects incomplete and invalid answers without recording progress", async () => {
    await expect(caller(10).completeParentLesson({ ...attempt, answers: [1] })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller(10).completeParentLesson({ ...attempt, answers: [1, 9] })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(repo.save).not.toHaveBeenCalled();
  });
});
