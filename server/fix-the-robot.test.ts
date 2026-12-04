import { describe, expect, it } from "vitest";
import { FIX_ROBOT_KEY, lessonAccess, ROBOT_PATH_KEY } from "../contracts/learning";
import { robotLessonFor, robotRun, solvedRobotLesson } from "../contracts/robot-path";

const fixes = [["right", "right"], ["down", "right", "right"], ["right", "down", "right", "down"]] as const;

describe("Fix the Robot", () => {
  it("unlocks after coding level one in Guided mode", () => {
    expect(lessonAccess(FIX_ROBOT_KEY, "guided", new Set())).toBe(false);
    expect(lessonAccess(FIX_ROBOT_KEY, "guided", new Set([ROBOT_PATH_KEY]))).toBe(true);
    expect(lessonAccess(FIX_ROBOT_KEY, "free", new Set())).toBe(true);
  });
  it("starts each puzzle with a blocked route and one repair", () => {
    const puzzles = robotLessonFor(FIX_ROBOT_KEY)!.puzzles;
    expect(puzzles.map((puzzle) => robotRun(puzzle, puzzle.starter!).blockedStep)).toEqual([1, 2, 2]);
    expect(solvedRobotLesson(fixes, FIX_ROBOT_KEY)).toBe(true);
    expect(solvedRobotLesson(puzzles.map((puzzle) => puzzle.starter!), FIX_ROBOT_KEY)).toBe(false);
  });
  it("requires all puzzle repairs and permits exactly one change per puzzle", () => {
    expect(solvedRobotLesson(fixes.slice(0, 2), FIX_ROBOT_KEY)).toBe(false);
    expect(solvedRobotLesson([["right", "right"], ["down", "right", "right"], ["right", "down", "right", "down", "down"]], FIX_ROBOT_KEY)).toBe(false);
    expect(solvedRobotLesson(fixes, "unrelated-lesson")).toBe(false);
  });
});
