import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./context";

const repo = vi.hoisted(() => {
  const rows = new Map<number, Map<string, unknown>>();
  const settings = new Map<number, "guided" | "free">();
  const completedKeys = new Map<string, string[]>();
  return {
    rows, settings, completedKeys,
    findLesson: vi.fn(async (id: number) => id === 1 ? {
      questions: [{ options: ["A", "B"], answer: 1 }, { options: ["A", "B"], answer: 0 }],
    } : id === 2 ? { curriculumKey: "math-count-it-once", questions: [{ options: ["A", "B"], answer: 0 }] }
      : id === 3 ? { curriculumKey: "coding-robot-path", questions: null }
      : id === 4 ? { curriculumKey: "coding-fix-the-robot", questions: null } : undefined),
    findKid: vi.fn(async (parentId: number, kidId: number) =>
      (parentId === 10 && kidId === 101) || (parentId === 20 && kidId === 201) ? { id: kidId } : undefined),
    plan: vi.fn(async (parentId: number, kidId: number) => ({ mode: settings.get(parentId) ?? "guided", entries: (completedKeys.get(`${parentId}:${kidId}`) ?? []).map((key) => ({ key })) })),
    mode: vi.fn(async (parentId: number, mode: "guided" | "free") => {
      settings.set(parentId, mode);
      return { saved: true };
    }),
    save: vi.fn(async (parentId: number, kidId: number, attempt: { attemptId: string }) => {
      const history = rows.get(parentId) ?? new Map();
      if (!history.has(attempt.attemptId)) history.set(attempt.attemptId, { ...attempt, kidId });
      rows.set(parentId, history);
    }),
    history: vi.fn(async (parentId: number, kidId: number) => [...(rows.get(parentId)?.values() ?? [])]
      .filter((attempt) => (attempt as { kidId: number }).kidId === kidId)),
    unassignedHistory: vi.fn(async () => []),
  };
});
vi.mock("./queries/parent-progress", () => ({
  findProgressLesson: repo.findLesson,
  saveParentAttempt: repo.save,
  listParentAttempts: repo.history,
  listUnassignedParentAttempts: repo.unassignedHistory,
  getLearningPlan: repo.plan,
  saveLearningMode: repo.mode,
}));
vi.mock("./queries/kidspark", () => ({
  createKid: vi.fn(), deleteKid: vi.fn(), findOwnedKid: repo.findKid, getKidProgress: vi.fn(),
  getParentStats: vi.fn(), listKids: vi.fn(), listLessons: vi.fn(), recordProgress: vi.fn(),
}));

import { kidsparkRouter } from "./kidspark-router";

const attempt = { kidId: 101, attemptId: "26c75560-5b3b-4ac8-88c2-d894b1178b03", lessonId: 1, answers: [1, 1] };
function caller(id?: number) {
  const user = id === undefined ? undefined : { id, role: "parent" } as TrpcContext["user"];
  return kidsparkRouter.createCaller({ req: new Request("http://localhost"), resHeaders: new Headers(), user });
}

describe("parent lesson progress", () => {
  beforeEach(() => { repo.rows.clear(); repo.settings.clear(); repo.completedKeys.clear(); vi.clearAllMocks(); });

  it("scores and saves under the signed-in parent, with separate histories", async () => {
    await expect(caller(10).completeParentLesson(attempt)).resolves.toEqual({ saved: true });
    expect(await caller(10).parentHistory({ parentId: 10, kidId: 101 })).toEqual([
      expect.objectContaining({ lessonId: 1, correct: 1, total: 2 }),
    ]);
    expect(await caller(20).parentHistory({ parentId: 20, kidId: 201 })).toEqual([]);
    await expect(caller(10).completeParentLesson(attempt)).resolves.toEqual({ saved: true });
    expect(await caller(10).parentHistory({ parentId: 10, kidId: 101 })).toHaveLength(1);
  });

  it("rejects anonymous reads and writes", async () => {
    await expect(caller().parentHistory({ parentId: 10, kidId: 101 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller().completeParentLesson(attempt)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(repo.save).not.toHaveBeenCalled();
  });

  it("rejects incomplete and invalid answers without recording progress", async () => {
    await expect(caller(10).completeParentLesson({ ...attempt, answers: [1] })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller(10).completeParentLesson({ ...attempt, answers: [1, 9] })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(repo.save).not.toHaveBeenCalled();
  });
});

describe("Arsyila authenticated learning", () => {
  beforeEach(() => { repo.rows.clear(); repo.settings.clear(); repo.completedKeys.clear(); vi.clearAllMocks(); });

  it("keeps parent mode and lesson access scoped to the signed-in account", async () => {
    await expect(caller().setLearningMode({ mode: "free" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller(10).learningPlan({ parentId: 20, kidId: 201 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller(10).completeParentLesson({ ...attempt, lessonId: 2, answers: [0] })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller(10).setLearningMode({ mode: "free" })).resolves.toMatchObject({ saved: true });
    await expect(caller(10).completeParentLesson({ ...attempt, lessonId: 2, answers: [0] })).resolves.toMatchObject({ saved: true });
    await expect(caller(20).learningPlan({ parentId: 20, kidId: 201 })).resolves.toMatchObject({ mode: "guided" });
  });

  it("verifies robot routes, saves under the parent, and rejects use of the quiz endpoint", async () => {
    const robot = { kidId: 101, lessonId: 3, attemptId: attempt.attemptId, routes: [["right", "right"], ["down", "right", "right"], ["right", "down", "right", "down"]] } as Parameters<ReturnType<typeof caller>["completeRobotPath"]>[0];
    await expect(caller().completeRobotPath(robot)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller(10).completeRobotPath({ ...robot, routes: [["left"], [], []] })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller(10).completeParentLesson({ ...attempt, lessonId: 3 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(repo.save).not.toHaveBeenCalled();
    await expect(caller(10).completeRobotPath(robot)).resolves.toMatchObject({ saved: true });
    expect(await caller(10).parentHistory({ parentId: 10, kidId: 101 })).toEqual([expect.objectContaining({ lessonId: 3, correct: 3, total: 3 })]);
  });

  it("requires Robot Path for guided debugging, while Free Practice allows it without a prerequisite", async () => {
    const robot = { kidId: 101, lessonId: 4, attemptId: attempt.attemptId, routes: [["right", "right"], ["down", "right", "right"], ["right", "down", "right", "down"]] } as Parameters<ReturnType<typeof caller>["completeRobotPath"]>[0];
    await expect(caller(10).completeRobotPath(robot)).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(repo.save).not.toHaveBeenCalled();
    repo.completedKeys.set("10:101", ["coding-robot-path"]);
    await expect(caller(10).completeParentLesson({ ...attempt, lessonId: 4 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller(10).completeRobotPath({ ...robot, routes: [["right", "up"], ...robot.routes.slice(1)] })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller(10).completeRobotPath(robot)).resolves.toMatchObject({ saved: true });
    await expect(caller(20).setLearningMode({ mode: "free" })).resolves.toMatchObject({ saved: true });
    await expect(caller(20).completeRobotPath({ ...robot, kidId: 201 })).resolves.toMatchObject({ saved: true });
    expect(await caller(10).parentHistory({ parentId: 10, kidId: 101 })).toEqual([expect.objectContaining({ lessonId: 4, correct: 3, total: 3 })]);
  });

});
