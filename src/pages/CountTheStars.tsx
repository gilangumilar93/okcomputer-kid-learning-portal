import { useReducer, useRef, useState } from "react";
import { Link } from "react-router";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/providers/trpc-client";
import { beginStarRound, countStarsAction, COUNT_STARS_ROUNDS, type StarRound } from "@/lib/count-stars";

function PlayRound({ round, last, onNext }: { round: StarRound; last: boolean; onNext: (choice: number) => void }) {
  const [state, dispatch] = useReducer((state: ReturnType<typeof beginStarRound>, action: Parameters<typeof countStarsAction>[2]) =>
    countStarsAction(round, state, action), undefined, beginStarRound);
  const ready = state.tapped.length === round.count;
  const firstChoice = state.firstChoice;

  return (
    <div className="space-y-5">
      <p className="text-2xl font-semibold">{ready ? round.prompt : "Tap each star."}</p>
      <div className="mx-auto flex max-w-72 flex-wrap justify-center gap-3" role="group" aria-label="Stars to count">
        {Array.from({ length: round.count }, (_, index) => {
          const number = state.tapped.indexOf(index) + 1;
          return (
            <button
              key={index}
              type="button"
              aria-label={number ? `Star ${index + 1}, counted as ${number}` : `Star ${index + 1}, not counted`}
              aria-disabled={number > 0}
              onClick={() => dispatch({ type: "tap", index })}
              className={`relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 ${number ? "border-amber-500 bg-amber-200" : "border-violet-200 bg-violet-50 hover:bg-violet-100"}`}
            >
              <Star aria-hidden="true" className={`h-10 w-10 ${number ? "fill-amber-400 text-amber-800" : "text-violet-700"}`} />
              {number > 0 && <span aria-hidden="true" className="absolute text-sm font-bold text-slate-950">{number}</span>}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="min-h-7 text-lg font-medium text-slate-700">
        {state.solved ? "You counted them!" : state.tried ? "Try again. You can count the stars from the beginning." : ready ? "Pick a number." : `${state.tapped.length} counted`}
      </p>
      {ready && !state.solved && (
        <div className="flex justify-center gap-3" role="group" aria-label="Choose the total">
          {round.options.map((option, index) => (
            <Button key={option} variant="outline" className="h-16 min-w-16 rounded-xl text-3xl" onClick={() => dispatch({ type: "answer", index })}>
              {option}
            </Button>
          ))}
        </div>
      )}
      {state.solved && firstChoice !== null && (
        <Button className="min-h-14 rounded-xl px-7 text-lg" onClick={() => onNext(firstChoice)}>
          {last ? "Finish" : "Next round"}
        </Button>
      )}
    </div>
  );
}

export default function CountTheStars({ lessonId, parentId, kidId }: { lessonId: number; parentId: number; kidId: number }) {
  const [choices, setChoices] = useState<number[]>([]);
  const attemptId = useRef<string | null>(null);
  const utils = trpc.useUtils();
  const completion = trpc.kidspark.completeParentLesson.useMutation({
    onSuccess: () => {
      void utils.kidspark.parentHistory.invalidate({ parentId, kidId });
      void utils.kidspark.learningPlan.invalidate({ parentId, kidId });
    },
  });
  const round = COUNT_STARS_ROUNDS[choices.length];
  const total = COUNT_STARS_ROUNDS.length;
  const save = (answers: number[]) => {
    attemptId.current ??= crypto.randomUUID();
    completion.mutate({ kidId, lessonId, answers, attemptId: attemptId.current });
  };
  const next = (choice: number) => {
    const answers = [...choices, choice];
    setChoices(answers);
    if (answers.length === total) save(answers);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-100 to-white text-slate-900">
      <header className="mx-auto flex max-w-xl items-center justify-between px-5 py-4">
        <Link to="/learn" className="font-semibold text-violet-800 underline underline-offset-4">Back to lessons</Link>
        <span className="font-medium">{round ? `Round ${choices.length + 1} of ${total}` : "Finished"}</span>
      </header>
      <main className="mx-auto max-w-xl px-4 py-5">
        <section className="space-y-5 rounded-3xl border border-violet-100 bg-white p-5 text-center shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-violet-800">Arsyila · Math pilot</p>
          <h1 className="text-3xl font-bold">Count the Stars</h1>
          {round ? (
            <PlayRound key={choices.length} round={round} last={choices.length === total - 1} onNext={next} />
          ) : (
            <div className="space-y-4">
              <Star aria-hidden="true" className="mx-auto h-14 w-14 fill-amber-300 text-amber-800" />
              <p className="text-2xl font-semibold">You finished Count the Stars!</p>
              <div aria-live="polite">
                {completion.isPending && <p>Saving to Parent Progress…</p>}
                {completion.isSuccess && <p>Saved to Parent Progress.</p>}
                {completion.isError && (
                  <div role="alert" className="space-y-2">
                    <p>Progress wasn’t saved. Try again before leaving.</p>
                    <Button onClick={() => save(choices)}>Retry save</Button>
                  </div>
                )}
              </div>
              {completion.isSuccess && <Button asChild variant="outline"><Link to="/parent">View Parent Progress</Link></Button>}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
