import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isLocalDemoEnabled, startLocalDemoSession } from "@/lib/local-demo";

export default function Login() {
  const navigate = useNavigate();
  const localDemo = isLocalDemoEnabled();

  const handleLogin = () => {
    if (localDemo) {
      startLocalDemoSession();
      navigate("/");
      return;
    }

    window.location.href = "/api/oauth/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-100 to-white">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">KidSpark Sign In</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-muted-foreground">
            {localDemo
              ? "Use the local demo account to explore sample lessons and family data."
              : "Parent sign-in lets you manage your child's learning progress."}
          </p>
          <Button className="w-full" onClick={handleLogin}>
            {localDemo ? "Enter Local Demo" : "Sign in with Kimi"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
