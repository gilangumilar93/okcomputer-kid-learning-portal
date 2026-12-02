import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/providers/trpc-client";
import { useAuth } from "@/hooks/useAuth";
import {
  addLocalDemoKid,
  endLocalDemoSession,
  getLocalDemoKids,
  isLocalDemoEnabled,
  LOCAL_DEMO_KIDS_EVENT,
} from "@/lib/local-demo";

export default function ParentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const localDemo = isLocalDemoEnabled();
  const utils = trpc.useUtils();
  const kidsQuery = trpc.kidspark.kids.useQuery(undefined, { enabled: !localDemo });
  const statsQuery = trpc.kidspark.parentStats.useQuery(undefined, { enabled: !localDemo });
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => window.location.assign("/"),
  });
  const createKid = trpc.kidspark.createKid.useMutation({
    onSuccess: () => utils.kidspark.kids.invalidate(),
  });

  const [demoKids, setDemoKids] = useState(getLocalDemoKids);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("👶");

  useEffect(() => {
    if (!localDemo) return;
    const refresh = () => setDemoKids(getLocalDemoKids());
    window.addEventListener(LOCAL_DEMO_KIDS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(LOCAL_DEMO_KIDS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [localDemo]);

  const kids = localDemo ? demoKids : kidsQuery.data;
  const isLoading = !localDemo && kidsQuery.isLoading;
  const stats = localDemo
    ? { totalKids: demoKids.length, totalLessons: 3, avgScore: 85 }
    : statsQuery.data;

  const handleCreate = () => {
    if (!name.trim()) return;
    if (localDemo) {
      addLocalDemoKid(name, avatar);
      setDemoKids(getLocalDemoKids());
      setName("");
      return;
    }

    createKid.mutate({ name: name.trim(), avatar, color: "bg-sky-200" });
    setName("");
  };

  if (!user) {
    return (
      <div className="p-8 text-center">
        Please sign in. <Link className="text-sky-700 underline" to="/login">Go to sign in</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <Link to="/" className="font-bold text-sky-700">KidSpark</Link>
        <div className="flex items-center gap-3">
          <span>Welcome, {user.name || "Parent"}</span>
          {user.role === "admin" && (
            <Button asChild variant="outline" size="sm">
              <Link to="/admin">Admin</Link>
            </Button>
          )}
          {localDemo && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                endLocalDemoSession();
                navigate("/");
              }}
            >
              Exit Demo Account
            </Button>
          )}
          {!localDemo && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              {logout.isPending ? "Signing out…" : "Sign out"}
            </Button>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <h1 className="text-3xl font-bold mb-6">Parent Dashboard</h1>

        {stats && (
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            <Card><CardContent className="pt-6 text-center"><div className="text-3xl font-bold">{stats.totalKids}</div><p>Children</p></CardContent></Card>
            <Card><CardContent className="pt-6 text-center"><div className="text-3xl font-bold">{stats.totalLessons}</div><p>Completed Lessons</p></CardContent></Card>
            <Card><CardContent className="pt-6 text-center"><div className="text-3xl font-bold">{stats.avgScore}%</div><p>Average Accuracy</p></CardContent></Card>
          </div>
        )}

        <Card className="mb-8">
          <CardHeader><CardTitle>Add a Child</CardTitle></CardHeader>
          <CardContent className="flex gap-2">
            <Input maxLength={20} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="max-w-xs" />
            <Input maxLength={8} placeholder="Avatar emoji" value={avatar} onChange={(e) => setAvatar(e.target.value)} className="max-w-[80px]" />
            <Button onClick={handleCreate} disabled={!localDemo && createKid.isPending}>Add</Button>
          </CardContent>
        </Card>

        <div className="grid sm:grid-cols-2 gap-4">
          {isLoading ? <p>Loading...</p> : kids?.map((kid) => (
            <Card key={kid.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-3xl">{kid.avatar}</span> {kid.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" size="sm">
                  <Link to={`/learn?kid=${kid.id}`}>View Progress</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
