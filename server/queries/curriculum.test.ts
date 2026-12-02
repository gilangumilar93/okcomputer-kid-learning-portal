import { describe, expect, it } from "vitest";
import { CURRICULUM } from "./curriculum";

describe("curriculum seed data", () => {
  it("includes lessons for each learning subject", () => {
    expect(new Set(CURRICULUM.map((lesson) => lesson.subject))).toEqual(
      new Set(["math", "english", "science"]),
    );
  });

  it("points every question at an available answer option", () => {
    for (const lesson of CURRICULUM) {
      expect(lesson.questions.length).toBeGreaterThan(0);
      for (const question of lesson.questions) {
        expect(question.options[question.answer]).toBeDefined();
      }
    }
  });
});
