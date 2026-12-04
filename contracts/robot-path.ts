export const DIRECTIONS = ["up", "right", "down", "left"] as const;
export type Direction = (typeof DIRECTIONS)[number];
type Point = readonly [number, number];
type Puzzle = { name: string; start: Point; goal: Point; walls: readonly Point[]; limit: number };
export const ROBOT_SIZE = 3;
export const ROBOT_PUZZLES: Puzzle[] = [
  { name: "Straight to the star", start: [0, 1], goal: [2, 1], walls: [], limit: 3 },
  { name: "Go around the wall", start: [0, 0], goal: [2, 1], walls: [[1, 0], [0, 2]], limit: 4 },
  { name: "Make a zigzag", start: [0, 0], goal: [2, 2], walls: [[0, 1], [2, 0], [1, 2]], limit: 5 },
];
export const ARROWS = { up: "↑", right: "→", down: "↓", left: "←" };
const STEPS: Record<Direction, Point> = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const equal = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];

export function robotRun(puzzle: Puzzle, commands: readonly Direction[]) {
  let position = puzzle.start;
  for (const command of commands) {
    const [dx, dy] = STEPS[command];
    const next: Point = [position[0] + dx, position[1] + dy];
    if (equal(position, puzzle.goal) || next.some((n) => n < 0 || n >= ROBOT_SIZE) || puzzle.walls.some((wall) => equal(wall, next))) {
      return { position, solved: false, status: "blocked" as const };
    }
    position = next;
  }
  const solved = commands.length <= puzzle.limit && equal(position, puzzle.goal);
  return { position, solved, status: solved ? "solved" as const : "short" as const };
}

export function solvedRobotLesson(routes: readonly (readonly Direction[])[]) {
  return routes.length === ROBOT_PUZZLES.length && ROBOT_PUZZLES.every((puzzle, i) => robotRun(puzzle, routes[i]).solved);
}
