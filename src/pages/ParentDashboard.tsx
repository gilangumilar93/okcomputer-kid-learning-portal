import { SUBJECT_LABEL, TRACKS, starCount, type LearningMode } from "@contracts/learning";
import { COUNT_STARS_KEY } from "@/lib/count-stars";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/providers/trpc-client";
import { useAuth } from "@/hooks/useAuth";
import { useLogout } from "@/hooks/useLogout";
import { isLocalDemoEnabled } from "@/lib/local-demo";

function ParentHistory({ parentId }: { parentId: number }) {
  const history = trpc.kidspark.parentHistory.useQuery({ parentId });
  if (history.isPending) return <p>Loading progress…</p>;
  if (history.isError) return (
    <div role="alert">
      <p>Progress couldn’t be loaded.</p>
      <Button variant="outline" onClick={() => void history.refetch()}>Try again</Button>
    </div>
  );
  if (!history.data.length) return <p>No lessons completed yet.</p>;

  return (
    <ol className="divide-y">
      {history.data.map((attempt) => (
        <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
          <div>
            <p className="font-medium">{attempt.title ?? "Lesson"}</p>
            <time className="text-sm text-muted-foreground" dateTime={attempt.completedAt.toISOString()}>
              {attempt.completedAt.toLocaleDateString()}
            </time>
          </div>
          {attempt.curriculumKey === COUNT_STARS_KEY ? (
            <div className="text-sm">
              <p>⭐ Completed</p>
              <p className="text-muted-foreground">{attempt.correct}/{attempt.total} correct on the first try</p>
            </div>
          ) : <span>{attempt.correct}/{attempt.total} correct</span>}
        </li>
      ))}
    </ol>
  );
}

function LearningControls({ parentId }: { parentId: number }) {
  const utils = trpc.useUtils();
  const plan = trpc.kidspark.learningPlan.useQuery({ parentId });
  const update = trpc.kidspark.setLearningMode.useMutation({
    onSuccess: () => utils.kidspark.learningPlan.invalidate({ parentId }),
  });
  if (plan.isPending) return <p>Loading learning settings…</p>;
  if (plan.isError) return <p role="alert">Learning settings couldn’t be loaded.</p>;
  const { mode, entries } = plan.data;
  return (
    <Card className="mb-5">
      <CardHeader><CardTitle>⭐ {starCount(entries.map(({ id }) => id))} stars earned</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <ul className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(SUBJECT_LABEL) as (keyof typeof SUBJECT_LABEL)[]).map((subject) => {
            const completed = entries.filter((entry) => entry.subject === subject);
            const levels = completed.filter(({ key }) => key && TRACKS[subject].includes(key)).length;
            return <li key={subject}>{SUBJECT_LABEL[subject]}: {levels}/{TRACKS[subject].length} levels · {completed.length} ⭐</li>;
          })}
        </ul>
        <fieldset className="space-y-2" disabled={update.isPending}>
          <legend className="font-semibold">Learning mode</legend>
          {([["guided", "Guided", "Finish a level to open the next."], ["free", "Free Practice", "Open any lesson without losing progress."]] as const).map(([value, label, details]) => (
            <label key={value} className="flex cursor-pointer items-start gap-2 rounded-lg border p-2">
              <input type="radio" name="learning-mode" checked={mode === value}
                onChange={() => update.mutate({ mode: value as LearningMode })} />
              <span><strong>{label}</strong><br />{details}</span>
            </label>
          ))}
        </fieldset>
        {update.isError && <p role="alert">Mode couldn’t be saved. Try again.</p>}
      </CardContent>
    </Card>
  );
}

export default function ParentDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const localDemo = isLocalDemoEnabled();
  const { logout, isPending: isLoggingOut } = useLogout();
  if (isLoading) return <p className="p-8 text-center">Checking sign-in…</p>;
  if (!user || !isAuthenticated) return (
    <div className="p-8 text-center">
      Please sign in. <Link className="text-sky-700 underline" to="/login">Go to sign in</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-6 py-4">
        <Link to="/" className="font-bold text-sky-700">Arsyila</Link>
        <div className="flex flex-wrap items-center gap-3">
          <span>Welcome, {user.name || "Parent"}</span>
          {user.role === "admin" && (
            <Button asChild variant="outline" size="sm"><Link to="/admin">Admin</Link></Button>
          )}
          <Button variant="outline" size="sm" onClick={() => void logout()} disabled={isLoggingOut}>
            {isLoggingOut ? "Signing out…" : localDemo ? "Exit Demo Account" : "Sign out"}
          </Button>
        </div>
      </header>
      <main className="container mx-auto max-w-5xl px-4 py-8">
        <h1 className="mb-4 text-3xl font-bold">Parent Dashboard</h1>
        <Button asChild className="mb-6"><Link to="/learn">Go to lessons</Link></Button>
        {!localDemo && <LearningControls key={user.id} parentId={user.id} />}
        <Card>
          <CardHeader><CardTitle>Recent lesson progress</CardTitle></CardHeader>
          <CardContent>
            {localDemo
              ? <p>Demo mode: lesson scores are shown at the end but not saved to an account.</p>
              : <ParentHistory key={user.id} parentId={user.id} />}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
