import { describe, expect, it } from "vitest";
import { AGE_FIVE_LESSONS } from "./age-five";
import { CURRICULUM, parentGuideFor } from "./curriculum";

describe("curriculum seed data", () => {
  it("uses a stable unique key for each built-in lesson", () => {
    expect(CURRICULUM.map((lesson) => lesson.curriculumKey)).toEqual(expect.arrayContaining([
      "math-number-adventure",
      "english-meet-the-animals",
      "science-weather-watcher",
    ]));
  });

  it("keeps five read-aloud lessons per age-five course, with stable keys", () => {
    const keys = CURRICULUM.map(lesson => lesson.curriculumKey);
    const ageFiveKeys = new Set(AGE_FIVE_LESSONS.map(lesson => lesson.curriculumKey));
    expect(new Set(keys).size).toBe(keys.length);
    expect(parentGuideFor("math-number-adventure")).toBeNull();
    expect(parentGuideFor(null)).toBeNull();
    for (const subject of ["math", "science", "english"]) {
      const lessons = CURRICULUM.filter(lesson => lesson.subject === subject && ageFiveKeys.has(lesson.curriculumKey));
      expect(lessons).toHaveLength(5);
      for (const lesson of lessons) {
        expect(parentGuideFor(lesson.curriculumKey)).toMatchObject({
          minutes: 6,
          goal: expect.any(String),
          activity: expect.any(String),
        });
        expect(lesson.questions).toHaveLength(3);
        for (const question of lesson.questions) {
          expect(question.options).toHaveLength(3);
          expect(question.feedback?.length).toBeGreaterThan(0);
        }
      }
    }
  });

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
