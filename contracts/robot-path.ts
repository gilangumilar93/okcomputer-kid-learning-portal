import { FIX_ROBOT_KEY, ROBOT_PATH_KEY } from "./learning.js";

export const DIRECTIONS = ["up", "right", "down", "left"] as const;
export type Direction = (typeof DIRECTIONS)[number];
type Point = readonly [number, number];
type Puzzle = { name: string; start: Point; goal: Point; walls: readonly Point[]; limit: number; starter?: readonly Direction[] };
export const ROBOT_SIZE = 3;
export const ROBOT_PUZZLES: Puzzle[] = [
  { name: "Straight to the star", start: [0, 1], goal: [2, 1], walls: [], limit: 3 },
  { name: "Go around the wall", start: [0, 0], goal: [2, 1], walls: [[1, 0], [0, 2]], limit: 4 },
  { name: "Make a zigzag", start: [0, 0], goal: [2, 2], walls: [[0, 1], [2, 0], [1, 2]], limit: 5 },
];
export const FIX_ROBOT_PUZZLES: Puzzle[] = [
  { name: "Fix the last arrow", start: [0, 1], goal: [2, 1], walls: [[1, 0]], limit: 2, starter: ["right", "up"] },
  { name: "Fix the middle arrow", start: [0, 0], goal: [2, 1], walls: [[1, 0], [1, 2]], limit: 3, starter: ["down", "down", "right"] },
  { name: "Fix the zigzag", start: [0, 0], goal: [2, 2], walls: [[0, 1], [2, 0], [1, 2]], limit: 4, starter: ["right", "down", "down", "down"] },
];

export function robotLessonFor(key: string | null | undefined) {
  if (key === ROBOT_PATH_KEY) return { title: "Robot Path", level: 1, puzzles: ROBOT_PUZZLES };
  if (key === FIX_ROBOT_KEY) return { title: "Fix the Robot", level: 2, puzzles: FIX_ROBOT_PUZZLES };
}

export const ARROWS = { up: "↑", right: "→", down: "↓", left: "←" };
const STEPS: Record<Direction, Point> = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const equal = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];

export function robotRun(puzzle: Puzzle, commands: readonly Direction[]) {
  let position = puzzle.start;
  for (const [step, command] of commands.entries()) {
    const [dx, dy] = STEPS[command];
    const next: Point = [position[0] + dx, position[1] + dy];
    if (equal(position, puzzle.goal) || next.some((n) => n < 0 || n >= ROBOT_SIZE) || puzzle.walls.some((wall) => equal(wall, next))) {
      return { position, solved: false, status: "blocked" as const, blockedStep: step };
    }
    position = next;
  }
  const solved = commands.length <= puzzle.limit && equal(position, puzzle.goal);
  return { position, solved, status: solved ? "solved" as const : "short" as const };
}

export function solvedRobotLesson(routes: readonly (readonly Direction[])[], key: string = ROBOT_PATH_KEY) {
  const lesson = robotLessonFor(key);
  return !!lesson && routes.length === lesson.puzzles.length && lesson.puzzles.every((puzzle, i) => {
    const route = routes[i];
    const starter = puzzle.starter;
    if (starter && (route.length !== starter.length || route.filter((command, step) => command !== starter[step]).length !== 1)) return false;
    return robotRun(puzzle, route).solved;
  });
}
