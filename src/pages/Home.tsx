import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-amber-50">
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2 text-2xl font-bold text-sky-700">
          <span>🌟</span> KidSpark
        </div>
        <div className="flex gap-2">
          {user ? (
            <>
              {user.role === "admin" && (
                <Button asChild variant="outline">
                  <Link to="/admin">Admin</Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to="/parent">Parent Dashboard</Link>
              </Button>
            </>
          ) : (
            <Button asChild>
              <Link to="/login">Sign In</Link>
            </Button>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-sky-800 mb-4">
          A Learning Playground for Kids
        </h1>
        <p className="text-xl text-sky-600 mb-8 max-w-2xl mx-auto">
          Learn math, English, and science through play while parents track progress.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Button asChild size="lg" className="text-lg px-8">
            <Link to="/learn">Start Learning →</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="text-lg px-8">
            <Link to="/parent">Parent Dashboard</Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            { emoji: "📐", title: "Interactive Lessons", desc: "Math, English, and science lessons" },
            { emoji: "📈", title: "Progress Tracking", desc: "Parents can follow their children's learning progress" },
            { emoji: "🌟", title: "Learning Through Play", desc: "Game-inspired activities make learning fun" },
          ].map((item) => (
            <Card key={item.title} className="border-0 shadow-md bg-white/80 backdrop-blur">
              <CardContent className="pt-6">
                <div className="text-4xl mb-2">{item.emoji}</div>
                <h3 className="font-semibold text-lg mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
