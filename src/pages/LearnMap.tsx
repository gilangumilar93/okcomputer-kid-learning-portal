import { lessonAccess, SUBJECT_LABEL, TRACKS } from "@contracts/learning";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChildSelector } from "@/components/ChildSelector";
import { useAuth } from "@/hooks/useAuth";
import { useFamilyKids } from "@/hooks/useFamilyKids";
import { trpc } from "@/providers/trpc-client";
import { getLocalDemoLearningPlan, isLocalDemoEnabled, localDemoLessons } from "@/lib/local-demo";

export default function LearnMap() {
  const localDemo = isLocalDemoEnabled();
  const auth = useAuth();
  const family = useFamilyKids(auth.user?.id);
  const query = trpc.kidspark.lessons.useQuery(undefined, { enabled: !localDemo && auth.isAuthenticated });
  const parentId = auth.user?.id;
  const kidId = family.activeKid?.id;
  const plan = trpc.kidspark.learningPlan.useQuery(
    { parentId: parentId ?? 0, kidId: kidId ?? 0 },
    { enabled: !localDemo && auth.isAuthenticated && parentId !== undefined && kidId !== undefined },
  );
  const demoPlan = localDemo && kidId !== undefined ? getLocalDemoLearningPlan(kidId) : undefined;
  const entries = localDemo ? demoPlan?.entries : plan.data?.entries;
  const mode = localDemo ? "free" : plan.data?.mode ?? "guided";
  const completedKeys = new Set(entries?.flatMap(({ key }) => key ? [key] : []));
  const completedIds = new Set(entries?.map(({ id }) => id));
  const lessons = localDemo ? localDemoLessons : query.data;
  const isLoading = !localDemo && (query.isLoading || family.isLoading || (!!kidId && plan.isLoading));
  const [subject, setSubject] = useState<"all" | keyof typeof SUBJECT_LABEL>("all");

  if (!localDemo && auth.isLoading) return <p className="p-8 text-center">Checking sign-in…</p>;
  if (!localDemo && !auth.isAuthenticated) return (
    <div className="p-8 text-center">
      <Button asChild><Link to="/login">Sign in to start learning</Link></Button>
    </div>
  );
  if (family.isError) return <p className="p-8 text-center" role="alert">Child profiles couldn’t be loaded.</p>;
  if (!family.isLoading && !family.activeKid) return (
    <div className="space-y-3 p-8 text-center">
      <p>Add a child profile before starting a learning path.</p>
      <Button asChild><Link to="/parent">Open Parent Dashboard</Link></Button>
    </div>
  );

  const filtered = lessons?.filter((l) => subject === "all" || l.subject === subject) ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white">
      <header className="px-6 py-4 flex items-center justify-between border-b bg-white/70 backdrop-blur">
        <Link to="/" className="text-xl font-bold text-indigo-700">← Arsyila</Link>
        <h1 className="text-2xl font-bold">Learning Map</h1>
        <ChildSelector kids={family.kids} activeKid={family.activeKid} onChange={family.selectKid} />
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-2 mb-6 justify-center">
          {(["all", "math", "english", "science", "coding"] as const).map((s) => (
            <Button
              key={s}
              variant={subject === s ? "default" : "outline"}
              onClick={() => setSubject(s)}
            >
              {s === "all" ? "All" : SUBJECT_LABEL[s]}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <p className="text-center">Loading...</p>
        ) : (query.isError || (!localDemo && plan.isError)) ? (
          <p className="text-center" role="alert">Lessons couldn’t be loaded.</p>
        ) : filtered.length === 0 ? (
          <p className="text-center">No lessons in this category yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((lesson) => {
              const key = "curriculumKey" in lesson ? lesson.curriculumKey : null;
              const level = key ? TRACKS[lesson.subject].indexOf(key) + 1 : 0;
              const done = completedIds.has(lesson.id);
              const open = localDemo || lessonAccess(key, mode, completedKeys);
              return (
              <Card key={lesson.id} className="hover:shadow-lg transition">
                <CardHeader>
                  <div className="text-3xl">{lesson.emoji}</div>
                  <CardTitle className="text-lg">{lesson.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{lesson.subtitle}</p>
                  <Badge variant="secondary">{SUBJECT_LABEL[lesson.subject]}{level ? ` · Level ${level}` : ""}</Badge>
                  {done && <span className="ml-2 text-sm font-medium">⭐ Completed</span>}
                  {open ? (
                    <Button asChild className="mt-4 w-full">
                      <Link to={`/lesson/${lesson.id}`}>{done ? "Play again" : "Start lesson"}</Link>
                    </Button>
                  ) : <p className="mt-4 rounded-lg bg-slate-100 p-2 text-center text-sm">Finish Level {level - 1} to unlock</p>}
                </CardContent>
              </Card>
            ); })}
          </div>
        )}
      </main>
    </div>
  );
}
