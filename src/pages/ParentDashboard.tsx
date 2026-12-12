import { SUBJECT_LABEL, TRACKS, starCount, type LearningMode } from "@contracts/learning";
import { COUNT_STARS_KEY } from "@/lib/count-stars";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChildSelector } from "@/components/ChildSelector";
import { trpc } from "@/providers/trpc-client";
import { useAuth } from "@/hooks/useAuth";
import { useFamilyKids } from "@/hooks/useFamilyKids";
import { useLogout } from "@/hooks/useLogout";
import {
  addLocalDemoKid,
  getLocalDemoAttempts,
  getLocalDemoLearningPlan,
  isLocalDemoEnabled,
  localDemoLessons,
} from "@/lib/local-demo";

function ParentHistory({ parentId, kidId, kidName }: { parentId: number; kidId: number; kidName: string }) {
  const history = trpc.kidspark.parentHistory.useQuery({ parentId, kidId });
  if (history.isPending) return <p>Loading progress…</p>;
  if (history.isError) return (
    <div role="alert">
      <p>Progress couldn’t be loaded.</p>
      <Button variant="outline" onClick={() => void history.refetch()}>Try again</Button>
    </div>
  );
  if (!history.data.length) return <p>No lessons completed yet for {kidName}.</p>;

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

function DemoHistory({ kidId, kidName }: { kidId: number; kidName: string }) {
  const attempts = getLocalDemoAttempts(kidId);
  if (!attempts.length) return <p>No lessons completed yet for {kidName}.</p>;
  return (
    <ol className="divide-y">
      {attempts.map((attempt) => {
        const lesson = localDemoLessons.find((entry) => entry.id === attempt.lessonId);
        return (
          <li key={attempt.attemptId} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div>
              <p className="font-medium">{lesson?.title ?? "Lesson"}</p>
              <time className="text-sm text-muted-foreground" dateTime={attempt.completedAt}>
                {new Date(attempt.completedAt).toLocaleDateString()}
              </time>
            </div>
            <span>{attempt.correct}/{attempt.total} correct</span>
          </li>
        );
      })}
    </ol>
  );
}

function FamilyProfiles({ localDemo, family }: {
  localDemo: boolean;
  family: ReturnType<typeof useFamilyKids>;
}) {
  const utils = trpc.useUtils();
  const createKid = trpc.kidspark.createKid.useMutation();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("🧒");
  const [message, setMessage] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const safeName = name.trim();
    if (!safeName) return;
    setMessage("");
    if (localDemo) {
      const kid = addLocalDemoKid(safeName, avatar);
      if (kid) {
        family.selectKid(kid.id);
        setName("");
        setMessage(`${kid.name}’s sample profile is ready.`);
      }
      return;
    }
    createKid.mutate({ name: safeName, avatar, color: "bg-sky-200" }, {
      onSuccess: async (kid) => {
        await utils.kidspark.kids.invalidate();
        family.selectKid(kid.id);
        setName("");
        setMessage(`${safeName}’s profile is ready.`);
      },
    });
  };

  return (
    <Card className="mb-5">
      <CardHeader><CardTitle>Children’s profiles</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {family.isLoading ? <p>Loading profiles…</p> : family.isError ? (
          <p role="alert">Profiles couldn’t be loaded. Refresh and try again.</p>
        ) : (
          <ChildSelector kids={family.kids} activeKid={family.activeKid} onChange={family.selectKid} label="Progress for" />
        )}
        <form className="flex flex-wrap items-end gap-3" onSubmit={submit}>
          <div className="min-w-48 flex-1 space-y-2">
            <Label htmlFor="child-name">Add a child</Label>
            <Input id="child-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={20} required placeholder="Child’s first name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="child-avatar">Avatar</Label>
            <select id="child-avatar" className="min-h-10 rounded-md border border-input bg-background px-3" value={avatar} onChange={(event) => setAvatar(event.target.value)}>
              {["🧒", "👧", "👦", "🦊", "🐼"].map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
          <Button type="submit" disabled={createKid.isPending}>{createKid.isPending ? "Adding…" : "Add profile"}</Button>
        </form>
        {message && <p className="text-sm text-emerald-800" role="status">{message}</p>}
        {!localDemo && createKid.isError && <p className="text-sm text-destructive" role="alert">Profile couldn’t be added. Try again.</p>}
      </CardContent>
    </Card>
  );
}

function LearningControls({ parentId, kidId, kidName }: { parentId: number; kidId: number; kidName: string }) {
  const utils = trpc.useUtils();
  const input = { parentId, kidId };
  const plan = trpc.kidspark.learningPlan.useQuery(input);
  const update = trpc.kidspark.setLearningMode.useMutation({
    onSuccess: () => utils.kidspark.learningPlan.invalidate(input),
  });
  if (plan.isPending) return <p>Loading learning settings…</p>;
  if (plan.isError) return <p role="alert">Learning settings couldn’t be loaded.</p>;
  const { mode, entries } = plan.data;
  return (
    <Card className="mb-5">
      <CardHeader><CardTitle>⭐ {kidName}’s learning progress · {starCount(entries.map(({ id }) => id))} stars</CardTitle></CardHeader>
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

function DemoLearningSummary({ kidId, kidName }: { kidId: number; kidName: string }) {
  const { entries } = getLocalDemoLearningPlan(kidId);
  return (
    <Card className="mb-5">
      <CardHeader><CardTitle>⭐ {kidName}’s sample progress · {starCount(entries.map(({ id }) => id))} stars</CardTitle></CardHeader>
      <CardContent>
        <ul className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(SUBJECT_LABEL) as (keyof typeof SUBJECT_LABEL)[]).map((subject) => {
            const completed = entries.filter((entry) => entry.subject === subject);
            const levels = completed.filter(({ key }) => key && TRACKS[subject].includes(key)).length;
            return <li key={subject}>{SUBJECT_LABEL[subject]}: {levels}/{TRACKS[subject].length} levels · {completed.length} ⭐</li>;
          })}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">Sample progress is saved in this browser for each child profile.</p>
      </CardContent>
    </Card>
  );
}

function UnassignedHistory() {
  const history = trpc.kidspark.unassignedHistory.useQuery();
  if (history.isPending || history.isError || !history.data.length) return null;
  return (
    <Card className="mt-5">
      <CardHeader><CardTitle>Earlier family progress</CardTitle></CardHeader>
      <CardContent>
        <p className="mb-3 text-sm text-muted-foreground">These lessons were completed before child profiles were selected. They are kept here and aren’t counted toward any child’s path.</p>
        <ul className="divide-y">
          {history.data.map((attempt) => (
            <li key={attempt.id} className="flex justify-between gap-3 py-2">
              <span>{attempt.title ?? "Lesson"}</span>
              <span>{attempt.correct}/{attempt.total} correct</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export default function ParentDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const localDemo = isLocalDemoEnabled();
  const { logout, isPending: isLoggingOut } = useLogout();
  const family = useFamilyKids(user?.id);
  if (isLoading) return <p className="p-8 text-center">Checking sign-in…</p>;
  if (!user || !isAuthenticated) return (
    <div className="p-8 text-center">
      Please sign in. <Link className="text-sky-700 underline" to="/login">Go to sign in</Link>
    </div>
  );

  const kid = family.activeKid;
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
        <FamilyProfiles localDemo={localDemo} family={family} />
        {family.isLoading ? <p>Loading child progress…</p> : kid ? (
          <>
            {localDemo
              ? <DemoLearningSummary key={kid.id} kidId={kid.id} kidName={kid.name} />
              : <LearningControls key={kid.id} parentId={user.id} kidId={kid.id} kidName={kid.name} />}
            <Card>
              <CardHeader><CardTitle>Recent progress for {kid.name}</CardTitle></CardHeader>
              <CardContent>
                {localDemo
                  ? <DemoHistory kidId={kid.id} kidName={kid.name} />
                  : <ParentHistory key={kid.id} parentId={user.id} kidId={kid.id} kidName={kid.name} />}
              </CardContent>
            </Card>
          </>
        ) : <p className="mb-5">Add a child profile to start a learning path.</p>}
        {!localDemo && <UnassignedHistory />}
      </main>
    </div>
  );
}
