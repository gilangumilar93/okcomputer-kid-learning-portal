import RobotPath from "./RobotPath";
import { lessonAccess } from "@contracts/learning";
import { robotLessonFor } from "@contracts/robot-path";
import CountTheStars from "./CountTheStars";
import { COUNT_STARS_KEY } from "@/lib/count-stars";
import { useRef, useState } from "react";
import { useParams, Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { LessonQuestion } from "@db/schema";
import type { ParentGuide } from "../../server/queries/age-five";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc-client";
import { isLocalDemoEnabled, localDemoLessons } from "@/lib/local-demo";

export default function LessonPlay() {
  const { id } = useParams();
  const lessonId = Number(id);
  const localDemo = isLocalDemoEnabled();
  const { user, isLoading, isAuthenticated } = useAuth();
  const query = trpc.kidspark.lessons.useQuery(undefined, { enabled: !localDemo && isAuthenticated });
  const plan = trpc.kidspark.learningPlan.useQuery({ parentId: user?.id ?? 0 }, { enabled: !localDemo && isAuthenticated && !!user });
  const lesson = (localDemo ? localDemoLessons : query.data)?.find((l) => l.id === lessonId);

  if (!localDemo && isLoading) return <div className="p-8 text-center">Checking sign-in…</div>;
  if (!localDemo && (!user || !isAuthenticated)) return (
    <div className="p-8 text-center"><Link className="underline" to="/login">Sign in to start a lesson</Link></div>
  );
  if (query.isLoading) return <div className="p-8 text-center">Loading lesson…</div>;
  if (query.isError) return <div className="p-8 text-center" role="alert">Lesson couldn’t be loaded.</div>;
  if (!lesson) return <div className="p-8 text-center">Lesson not found.</div>;
  const lessonKey = "curriculumKey" in lesson ? lesson.curriculumKey : null;
  if (!localDemo && user) {
    if (plan.isPending) return <div className="p-8 text-center">Loading learning path…</div>;
    if (plan.isError) return <div className="p-8 text-center" role="alert">Learning path couldn’t be loaded.</div>;
    const completed = new Set(plan.data.entries.flatMap(({ key }) => key ? [key] : []));
    if (!lessonAccess(lessonKey, plan.data.mode, completed)) return (
      <div className="p-8 text-center">Finish the previous level first. <Link className="underline" to="/learn">Back to lessons</Link></div>
    );
    const robot = robotLessonFor(lessonKey);
    if (robot) return <RobotPath key={`${user.id}:${lesson.id}`} lessonId={lesson.id} parentId={user.id} lesson={robot} />;
  }
  if (!lesson.questions?.length) return <div className="p-8 text-center">This lesson has no questions yet.</div>;

  if (!localDemo && user && "curriculumKey" in lesson && lesson.curriculumKey === COUNT_STARS_KEY) {
    return <CountTheStars key={`${user.id}:${lesson.id}`} lessonId={lesson.id} parentId={user.id} />;
  }

  const guide = "guide" in lesson ? lesson.guide : null;
  return <LessonSession guide={guide} key={`${user?.id ?? "demo"}:${lessonId}`} lesson={lesson} localDemo={localDemo} parentId={user?.id} />;
}

function LessonSession({ lesson, guide, localDemo, parentId }: {
  lesson: { id: number; title: string; emoji: string | null; questions: LessonQuestion[] | null };
  guide: ParentGuide | null;
  localDemo: boolean;
  parentId: number | undefined;
}) {
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const attemptId = useRef<string | null>(null);
  const utils = trpc.useUtils();
  const completion = trpc.kidspark.completeParentLesson.useMutation({
    onSuccess: () => {
      if (parentId !== undefined) {
        void utils.kidspark.parentHistory.invalidate({ parentId });
        void utils.kidspark.learningPlan.invalidate({ parentId });
      }
    },
  });

  const saveAttempt = (choices: number[]) => {
    if (localDemo) return;
    attemptId.current ??= crypto.randomUUID();
    completion.mutate({ attemptId: attemptId.current, lessonId: lesson.id, answers: choices });
  };

  const questions = lesson.questions || [];
  const q = questions[current];
  const progress = ((current + (answered ? 1 : 0)) / questions.length) * 100;

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === q.answer) setScore((s) => s + 1);
    const choices = [...answers, idx];
    setAnswers(choices);
    if (choices.length === questions.length) saveAttempt(choices);
  };

  const next = () => {
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
      setAnswered(false);
      setSelected(null);
    }
  };

  const finished = current === questions.length - 1 && answered;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <header className="px-4 py-3 flex items-center gap-4 border-b">
        <Link to="/learn" className="text-sky-700">← Back</Link>
        <div className="flex-1">
          <Progress value={progress} className="h-2" />
        </div>
        <span className="text-sm">{current + 1}/{questions.length}</span>
      </header>

      <main className="container max-w-2xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <div className="text-5xl text-center">{lesson.emoji}</div>
            <CardTitle className="text-center">{lesson.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {guide && current === 0 && !answered && (
              <details className="rounded-lg border border-amber-200 bg-amber-50 p-4" open>
                <summary className="cursor-pointer font-semibold">Read and play together · about {guide.minutes} minutes</summary>
                <p className="mt-2">{guide.goal}</p>
                <p className="mt-2">{guide.activity}</p>
                <p className="mt-2 text-sm text-muted-foreground">Read the choices aloud. Pointing or answering in Bahasa Indonesia is OK.</p>
              </details>
            )}
            {q && (
              <>
                <p className="text-xl text-center font-medium">{q.prompt}</p>
                {q.visual && <p className="text-4xl text-center">{q.visual}</p>}
                <div className="grid gap-3">
                  {q.options.map((opt, idx) => (
                    <Button
                      key={idx}
                      variant={answered && idx === q.answer ? "default" : answered && idx === selected ? "destructive" : "outline"}
                      className="h-auto py-4 text-lg"
                      onClick={() => handleAnswer(idx)}
                      disabled={answered}
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
              </>
            )}

            {answered && q?.feedback && (
              <p className="rounded-lg bg-slate-50 p-3 text-center" aria-live="polite">{q.feedback}</p>
            )}

            {finished ? (
              <div className="text-center space-y-4">
                <p className="text-2xl">⭐ Lesson complete!</p>
                {localDemo && <p>Score: {score}/{questions.length}</p>}
                {localDemo ? <p>Demo only. This score isn’t saved.</p> : (
                  <div aria-live="polite">
                    {completion.isPending && <p>Saving progress…</p>}
                    {completion.isSuccess && <p>Progress saved.</p>}
                    {completion.isError && (
                      <div role="alert" className="space-y-2">
                        <p>Progress couldn’t be saved. Retry before leaving this lesson.</p>
                        <Button onClick={() => saveAttempt(answers)}>Retry save</Button>
                      </div>
                    )}
                  </div>
                )}
                {(localDemo || completion.isSuccess) && (
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button asChild><Link to="/learn">Back to Lessons</Link></Button>
                    {!localDemo && (
                      <Button asChild variant="outline"><Link to="/parent">View progress</Link></Button>
                    )}
                  </div>
                )}
              </div>
            ) : answered && (
              <Button className="w-full" onClick={next}>Next Question</Button>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
