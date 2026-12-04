import { useRef, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { trpc } from "@/providers/trpc-client";
import { ARROWS, DIRECTIONS, ROBOT_PUZZLES, ROBOT_SIZE, robotRun, type Direction } from "@contracts/robot-path";

function PuzzleRound({ index, onDone }: { index: number; onDone: (commands: Direction[]) => void }) {
  const puzzle = ROBOT_PUZZLES[index];
  const [commands, setCommands] = useState<Direction[]>([]);
  const [result, setResult] = useState<ReturnType<typeof robotRun>>();
  const [rx, ry] = result?.position ?? puzzle.start;
  const append = (direction: Direction) => {
    setCommands((prev) => prev.length < puzzle.limit ? [...prev, direction] : prev);
    setResult(undefined);
  };
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{puzzle.name}</h2>
      <p>Add arrows, then press Play.</p>
      <div className="mx-auto grid w-fit grid-cols-3 gap-2" role="group" aria-label="Robot board">
        {Array.from({ length: ROBOT_SIZE * ROBOT_SIZE }, (_, i) => {
          const x = i % ROBOT_SIZE;
          const y = Math.floor(i / ROBOT_SIZE);
          const robot = rx === x && ry === y;
          const goal = puzzle.goal[0] === x && puzzle.goal[1] === y;
          const wall = puzzle.walls.some(([wx, wy]) => wx === x && wy === y);
          const label = robot ? goal ? "Robot at the star" : "Robot" : goal ? "Star" : wall ? "Wall" : "Empty";
          return (
            <div key={i} role="img" aria-label={`Row ${y + 1}, column ${x + 1}: ${label}`}
              className={`grid h-16 w-16 place-items-center rounded-xl border text-3xl sm:h-20 sm:w-20 ${wall ? "border-slate-500 bg-slate-200" : "border-indigo-200 bg-indigo-50"}`}>
              <span aria-hidden="true">{robot ? "🤖" : goal ? "⭐" : wall ? "🧱" : ""}</span>
            </div>
          );
        })}
      </div>
      <p className="min-h-9 rounded-lg bg-indigo-50 p-2 text-xl" aria-label={`Path: ${commands.join(", ") || "empty"}`}>
        {commands.map((direction) => ARROWS[direction]).join(" ") || "Add an arrow"}
      </p>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Add a direction">
        {DIRECTIONS.map((direction) => (
          <Button key={direction} variant="outline" className="h-12 min-w-12 text-2xl" aria-label={`Add ${direction}`}
            disabled={result?.solved || commands.length >= puzzle.limit} onClick={() => append(direction)}>
            {ARROWS[direction]}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {result?.solved ? <Button onClick={() => onDone(commands)}>{index === ROBOT_PUZZLES.length - 1 ? "Finish" : "Next puzzle"}</Button> : (
          <>
            <Button variant="outline" disabled={!commands.length} onClick={() => { setCommands(commands.slice(0, -1)); setResult(undefined); }}>Undo</Button>
            <Button variant="outline" disabled={!commands.length} onClick={() => { setCommands([]); setResult(undefined); }}>Clear</Button>
            <Button disabled={!commands.length} onClick={() => setResult(robotRun(puzzle, commands))}>Play</Button>
          </>
        )}
      </div>
      <p aria-live="polite" className="min-h-7 text-sm">
        {result?.status === "solved" ? "You reached the star!" : result?.status === "blocked" ? "That path is blocked. Change an arrow and try again." : result?.status === "short" ? "The robot needs another step. Try again!" : ""}
      </p>
    </div>
  );
}

export default function RobotPath({ lessonId, parentId }: { lessonId: number; parentId: number }) {
  const [routes, setRoutes] = useState<Direction[][]>([]);
  const attemptId = useRef<string | null>(null);
  const utils = trpc.useUtils();
  const complete = trpc.kidspark.completeRobotPath.useMutation({
    onSuccess: () => {
      void utils.kidspark.parentHistory.invalidate({ parentId });
      void utils.kidspark.learningPlan.invalidate({ parentId });
    },
  });
  const save = (solutions: Direction[][]) => {
    attemptId.current ??= crypto.randomUUID();
    complete.mutate({ lessonId, attemptId: attemptId.current, routes: solutions });
  };
  return (
    <main className="mx-auto max-w-xl space-y-4 p-4 text-center">
      <Link className="text-indigo-700 underline" to="/learn">Back to lessons</Link>
      <section className="space-y-4 rounded-3xl border border-indigo-100 bg-white p-4 shadow-sm sm:p-8">
        <p className="font-semibold text-indigo-700">Arsyila · Coding for Kids</p>
        <h1 className="text-3xl font-bold">Robot Path</h1>
        {routes.length < ROBOT_PUZZLES.length ? (
          <>
            <p>Puzzle {routes.length + 1} of {ROBOT_PUZZLES.length}</p>
            <PuzzleRound key={routes.length} index={routes.length} onDone={(commands) => {
              const next = [...routes, commands];
              setRoutes(next);
              if (next.length === ROBOT_PUZZLES.length) save(next);
            }} />
          </>
        ) : (
          <div className="space-y-3" aria-live="polite">
            {complete.isPending && <p>Saving to Parent Progress…</p>}
            {complete.isSuccess && <><p className="text-xl font-semibold">⭐ You finished Robot Path!</p><Button asChild><Link to="/learn">Next activity</Link></Button></>}
            {complete.isError && <><p role="alert">Progress wasn’t saved.</p><Button onClick={() => save(routes)}>Retry save</Button></>}
          </div>
        )}
      </section>
    </main>
  );
}
