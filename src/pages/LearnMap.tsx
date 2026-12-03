import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc-client";
import { isLocalDemoEnabled, localDemoLessons } from "@/lib/local-demo";

export default function LearnMap() {
  const localDemo = isLocalDemoEnabled();
  const auth = useAuth();
  const query = trpc.kidspark.lessons.useQuery(undefined, { enabled: !localDemo && auth.isAuthenticated });
  const lessons = localDemo ? localDemoLessons : query.data;
  const isLoading = !localDemo && query.isLoading;
  const [subject, setSubject] = useState<"all" | "math" | "english" | "science">("all");

  if (!localDemo && auth.isLoading) return <p className="p-8 text-center">Checking sign-in…</p>;
  if (!localDemo && !auth.isAuthenticated) return (
    <div className="p-8 text-center">
      <Button asChild><Link to="/login">Sign in to start learning</Link></Button>
    </div>
  );

  const filtered = lessons?.filter((l) => subject === "all" || l.subject === subject) ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white">
      <header className="px-6 py-4 flex items-center justify-between border-b bg-white/70 backdrop-blur">
        <Link to="/" className="text-xl font-bold text-indigo-700">← KidSpark</Link>
        <h1 className="text-2xl font-bold">Learning Map</h1>
        <div />
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6 justify-center">
          {(["all", "math", "english", "science"] as const).map((s) => (
            <Button
              key={s}
              variant={subject === s ? "default" : "outline"}
              onClick={() => setSubject(s)}
            >
              {s === "all" ? "All" : s === "math" ? "Math" : s === "english" ? "English" : "Science"}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <p className="text-center">Loading...</p>
        ) : query.isError ? (
          <p className="text-center" role="alert">Lessons couldn’t be loaded.</p>
        ) : filtered.length === 0 ? (
          <p className="text-center">No lessons in this category yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((lesson) => (
              <Card key={lesson.id} className="hover:shadow-lg transition">
                <CardHeader>
                  <div className="text-3xl">{lesson.emoji}</div>
                  <CardTitle className="text-lg">{lesson.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{lesson.subtitle}</p>
                  <Badge variant="secondary">{lesson.subject}</Badge>
                  <Button asChild className="mt-4 w-full">
                    <Link to={`/lesson/${lesson.id}`}>Start Lesson</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
