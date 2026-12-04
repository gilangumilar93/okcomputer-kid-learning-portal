import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { beginStarRound, countStarsAction, COUNT_STARS_ROUNDS } from "../src/lib/count-stars";

describe("Count the Stars", () => {
  const round = COUNT_STARS_ROUNDS[0];
  it("matches the counted stars to the correct option", () => {
    expect(COUNT_STARS_ROUNDS.map(({ count }) => count)).toEqual([2, 3, 5]);
    for (const { count, options, answer } of COUNT_STARS_ROUNDS) {
      expect(Number(options[answer])).toBe(count);
      expect(new Set(options).size).toBe(options.length);
    }
  });

  it("seeds the same answer options used by the app into staging only", () => {
    const sql = readFileSync(new URL("../db/staging/count-the-stars.sql", import.meta.url), "utf8");
    expect(sql).toContain("INSERT INTO ok_computer_staging.lessons");
    const payload = sql.match(/'\[.*\]'/)?.[0];
    expect(payload).toBeDefined();
    expect(JSON.parse(payload!.slice(1, -1))).toEqual(COUNT_STARS_ROUNDS.map(({ prompt, options, answer }) => ({ prompt, options, answer })));
  });

  it("ignores duplicate taps, invalid targets, and early answers", () => {
    const initial = beginStarRound();
    const first = countStarsAction(round, initial, { type: "tap", index: 1 });
    expect(first.tapped).toEqual([1]);
    expect(countStarsAction(round, first, { type: "tap", index: 1 })).toBe(first);
    expect(countStarsAction(round, first, { type: "tap", index: 2 })).toBe(first);
    expect(countStarsAction(round, first, { type: "answer", index: round.answer })).toBe(first);
  });

  it("allows repeated guesses without losing the first answer and locks a solved round", () => {
    const first = countStarsAction(round, beginStarRound(), { type: "tap", index: 1 });
    const ready = countStarsAction(round, first, { type: "tap", index: 0 });
    const wrong = countStarsAction(round, ready, { type: "answer", index: 0 });
    expect(wrong).toMatchObject({ firstChoice: 0, solved: false, tried: true });
    const solved = countStarsAction(round, wrong, { type: "answer", index: round.answer });
    expect(solved).toMatchObject({ firstChoice: 0, solved: true });
    expect(countStarsAction(round, solved, { type: "answer", index: 2 })).toBe(solved);
    expect(beginStarRound()).toMatchObject({ tapped: [], firstChoice: null, solved: false });
  });
});
