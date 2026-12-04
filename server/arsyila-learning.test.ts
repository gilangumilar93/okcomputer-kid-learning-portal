import { describe, expect, it } from "vitest";
import { lessonAccess, starCount, TRACKS } from "../contracts/learning";
import { ROBOT_PUZZLES, robotRun, solvedRobotLesson } from "../contracts/robot-path";

describe("Arsyila completion and progression", () => {
  it("starts each guided track at its first lesson and preserves free practice", () => {
    for (const keys of Object.values(TRACKS)) {
      expect(lessonAccess(keys[0], "guided", new Set())).toBe(true);
      if (keys[1]) {
        expect(lessonAccess(keys[1], "guided", new Set())).toBe(false);
        expect(lessonAccess(keys[1], "free", new Set())).toBe(true);
        expect(lessonAccess(keys[1], "guided", new Set([keys[0]]))).toBe(true);
        expect(lessonAccess(keys[1], "guided", new Set([keys[1]]))).toBe(true);
      }
    }
    expect(lessonAccess("math-number-adventure", "guided", new Set())).toBe(true);
  });
  it("counts one star for repeated completions", () => {
    expect(starCount([7, 7, 8])).toBe(2);
  });
});

describe("Robot Path", () => {
  it("requires all three real paths and rejects extra moves after arriving", () => {
    const routes = [["right", "right"], ["down", "right", "right"], ["right", "down", "right", "down"]] as const;
    expect(solvedRobotLesson(routes)).toBe(true);
    expect(solvedRobotLesson(routes.slice(0, 2))).toBe(false);
    expect(robotRun(ROBOT_PUZZLES[0], ["right", "right", "left"]).solved).toBe(false);
  });
  it("does not let a robot walk through walls or leave the board", () => {
    expect(robotRun(ROBOT_PUZZLES[0], ["left"]).status).toBe("blocked");
    expect(robotRun(ROBOT_PUZZLES[1], ["right"]).status).toBe("blocked");
    expect(robotRun(ROBOT_PUZZLES[0], ["right"]).status).toBe("short");
  });
});
