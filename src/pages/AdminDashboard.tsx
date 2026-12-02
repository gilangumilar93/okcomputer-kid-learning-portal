import { Link } from "react-router";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { isLocalDemoEnabled } from "@/lib/local-demo";
import { trpc } from "@/providers/trpc-client";

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const localDemo = isLocalDemoEnabled();
  const summary = trpc.admin.summary.useQuery(undefined, {
    enabled: !localDemo && user?.role === "admin",
  });
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => window.location.assign("/"),
  });

  if (isLoading) {
    return <p className="p-8 text-center">Loading account…</p>;
  }

  if (!user) {
    return (
      <div className="p-8 text-center space-y-3">
        <p>Please sign in to continue.</p>
        <Button asChild><Link to="/login">Go to sign in</Link></Button>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="p-8 text-center space-y-3">
        <h1 className="text-2xl font-bold">Admin access required</h1>
        <p className="text-muted-foreground">This account does not have administrator access.</p>
        <Button asChild variant="outline"><Link to="/parent">Parent Dashboard</Link></Button>
      </div>
    );
  }

  const previewData = localDemo && user.role === "admin"
    ? { totalUsers: 12, totalKids: 18, totalLessons: 3 }
    : summary.data;
  const metrics = [
    { label: "Registered accounts", value: previewData?.totalUsers },
    { label: "Children", value: previewData?.totalKids },
    { label: "Lessons", value: previewData?.totalLessons },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <Link to="/" className="font-bold text-sky-700">KidSpark</Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/parent">Parent Dashboard</Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            {logout.isPending ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck className="size-8 text-sky-700" aria-hidden="true" />
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Signed in as {user.name || "Administrator"}</p>
          </div>
        </div>

        {localDemo && (
          <p className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            Sample preview data. This session is not connected to admin services.
          </p>
        )}

        {summary.isError && (
          <p className="mb-4 text-sm text-destructive" role="alert">
            Could not load admin metrics. Please refresh and try again.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          {metrics.map((metric) => (
            <Card key={metric.label}>
              <CardHeader><CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle></CardHeader>
              <CardContent className="text-3xl font-bold">
                {metric.value ?? (summary.isLoading ? "…" : "—")}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
