import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isLocalDemoEnabled, startLocalDemoSession } from "@/lib/local-demo";

export default function Login() {
  const navigate = useNavigate();
  const localDemo = isLocalDemoEnabled();

  const handleLogin = (role: "parent" | "admin" = "parent") => {
    if (localDemo) {
      startLocalDemoSession(role);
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
          {localDemo ? (
            <Button className="w-full" onClick={() => handleLogin()}>
              Enter Local Demo
            </Button>
          ) : (
            <Button className="w-full" asChild>
              <a href="/api/oauth/login" data-oai-siwc-button>
                Continue with ChatGPT
              </a>
            </Button>
          )}
          {localDemo && (
            <div className="space-y-2">
              <Button
                className="w-full"
                variant="outline"
                onClick={() => handleLogin("admin")}
              >
                Preview Admin Dashboard
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Sample preview only. This account has no access to real admin data.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
