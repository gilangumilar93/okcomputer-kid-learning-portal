import { useRef, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { trpc } from "@/providers/trpc-client";
import { ARROWS, DIRECTIONS, ROBOT_SIZE, robotLessonFor, robotRun, type Direction } from "@contracts/robot-path";

type RobotLesson = NonNullable<ReturnType<typeof robotLessonFor>>;

function PuzzleRound({ puzzle, isLast, onDone }: { puzzle: RobotLesson["puzzles"][number]; isLast: boolean; onDone: (commands: Direction[]) => void }) {
  const starter = puzzle.starter;
  const [commands, setCommands] = useState<Direction[]>(() => [...(starter ?? [])]);
  const [selectedStep, setSelectedStep] = useState<number>();
  const [result, setResult] = useState<ReturnType<typeof robotRun>>();
  const [hint, setHint] = useState(false);
  const [rx, ry] = result?.position ?? puzzle.start;
  const changeArrow = (direction: Direction) => {
    if (starter && selectedStep !== undefined) {
      setCommands(starter.map((base, step) => step === selectedStep ? direction : base));
    } else if (!starter) {
      setCommands((prev) => prev.length < puzzle.limit ? [...prev, direction] : prev);
    }
    setResult(undefined);
    setHint(false);
  };
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{puzzle.name}</h2>
      <p>{starter ? "Press Play. Pick one arrow to fix." : "Add arrows, then press Play."}</p>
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
      {starter ? (
        <div className="flex flex-wrap justify-center gap-2 rounded-lg bg-indigo-50 p-2" role="group" aria-label="Choose the arrow to fix">
          {commands.map((direction, step) => (
            <Button key={step} variant={selectedStep === step ? "default" : "outline"} className="h-14 min-w-14 flex-col gap-0 px-2"
              aria-label={`Arrow ${step + 1}: ${direction}`} aria-pressed={selectedStep === step}
              disabled={result?.solved} onClick={() => setSelectedStep(step)}>
              <span className="text-xs">{step + 1}</span>
              <span className="text-2xl leading-none">{ARROWS[direction]}</span>
            </Button>
          ))}
        </div>
      ) : (
        <p className="min-h-9 rounded-lg bg-indigo-50 p-2 text-xl" aria-label={`Path: ${commands.join(", ") || "empty"}`}>
          {commands.map((direction) => ARROWS[direction]).join(" ") || "Add an arrow"}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={starter ? "Choose a replacement arrow" : "Add a direction"}>
        {DIRECTIONS.map((direction) => (
          <Button key={direction} variant="outline" className="h-12 min-w-12 text-2xl" aria-label={`${starter ? "Replace with" : "Add"} ${direction}`}
            disabled={result?.solved || (starter ? selectedStep === undefined : commands.length >= puzzle.limit)} onClick={() => changeArrow(direction)}>
            {ARROWS[direction]}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {result?.solved ? <Button onClick={() => onDone(commands)}>{isLast ? "Finish" : "Next puzzle"}</Button> : (
          <>
            {starter ? (
              <Button variant="outline" onClick={() => { setCommands([...starter]); setSelectedStep(undefined); setResult(undefined); setHint(false); }}>Reset</Button>
            ) : (
              <>
                <Button variant="outline" disabled={!commands.length} onClick={() => { setCommands(commands.slice(0, -1)); setResult(undefined); }}>Undo</Button>
                <Button variant="outline" disabled={!commands.length} onClick={() => { setCommands([]); setResult(undefined); }}>Clear</Button>
              </>
            )}
            <Button disabled={!commands.length} onClick={() => { setResult(robotRun(puzzle, commands)); setHint(false); }}>Play</Button>
            {starter && result?.status === "blocked" && (
              <Button variant="outline" onClick={() => setHint(true)}>Hint</Button>
            )}
          </>
        )}
      </div>
      <p aria-live="polite" className="min-h-7 text-sm">
        {result?.status === "solved" ? "You reached the star!" : result?.status === "blocked"
          ? hint ? `The robot stopped at arrow ${result.blockedStep + 1}. Try changing it.` : "That path is blocked. Change an arrow and try again."
          : result?.status === "short" ? starter ? "That path missed the star. Try a different arrow." : "The robot needs another step. Try again!" : ""}
      </p>
    </div>
  );
}

export default function RobotPath({ lessonId, parentId, kidId, kidName, lesson }: { lessonId: number; parentId: number; kidId: number; kidName: string; lesson: RobotLesson }) {
  const [routes, setRoutes] = useState<Direction[][]>([]);
  const attemptId = useRef<string | null>(null);
  const utils = trpc.useUtils();
  const complete = trpc.kidspark.completeRobotPath.useMutation({
    onSuccess: () => {
      void utils.kidspark.parentHistory.invalidate({ parentId, kidId });
      void utils.kidspark.learningPlan.invalidate({ parentId, kidId });
    },
  });
  const save = (solutions: Direction[][]) => {
    attemptId.current ??= crypto.randomUUID();
    complete.mutate({ kidId, lessonId, attemptId: attemptId.current, routes: solutions });
  };
  return (
    <main className="mx-auto max-w-xl space-y-4 p-4 text-center">
      <Link className="text-indigo-700 underline" to="/learn">Back to lessons</Link>
      <section className="space-y-4 rounded-3xl border border-indigo-100 bg-white p-4 shadow-sm sm:p-8">
        <p className="font-semibold text-indigo-700">For {kidName} · Arsyila · Coding for Kids · Level {lesson.level}</p>
        <h1 className="text-3xl font-bold">{lesson.title}</h1>
        {routes.length < lesson.puzzles.length ? (
          <>
            <p>Puzzle {routes.length + 1} of {lesson.puzzles.length}</p>
            <PuzzleRound key={routes.length} puzzle={lesson.puzzles[routes.length]} isLast={routes.length === lesson.puzzles.length - 1} onDone={(commands) => {
              const next = [...routes, commands];
              setRoutes(next);
              if (next.length === lesson.puzzles.length) save(next);
            }} />
          </>
        ) : (
          <div className="space-y-3" aria-live="polite">
            {complete.isPending && <p>Saving to Parent Progress…</p>}
            {complete.isSuccess && <><p className="text-xl font-semibold">⭐ You finished {lesson.title}!</p><Button asChild><Link to="/learn">Next activity</Link></Button></>}
            {complete.isError && <><p role="alert">Progress wasn’t saved.</p><Button onClick={() => save(routes)}>Retry save</Button></>}
          </div>
        )}
      </section>
    </main>
  );
}
