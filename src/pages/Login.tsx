import { useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isLocalDemoEnabled, startLocalDemoSession } from "@/lib/local-demo";
import { firebaseAuth, firebaseAuthConfigured } from "@/lib/firebase";
import { trpc } from "@/providers/trpc-client";

type FormMode = "sign-in" | "create-account";

function firebaseErrorMessage(error: unknown) {
  const code =
    error && typeof error === "object" && "code" in error
      ? String(error.code)
      : "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password is incorrect.";
    case "auth/email-already-in-use":
      return "An account already uses that email. Try signing in.";
    case "auth/weak-password":
      return "Choose a password with at least 8 characters.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was closed before it finished.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a bit and try again.";
    case "auth/network-request-failed":
      return "Could not reach the sign-in service. Check your connection.";
    default:
      return "Sign-in failed. Please try again.";
  }
}

export default function Login() {
  const navigate = useNavigate();
  const localDemo = isLocalDemoEnabled();
  const familyOnly = import.meta.env.VITE_FAMILY_ONLY === "true";
  const syncAccount = trpc.auth.sync.useMutation();
  const utils = trpc.useUtils();
  const [mode, setMode] = useState<FormMode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const handleDemoLogin = (role: "parent" | "admin" = "parent") => {
    startLocalDemoSession(role);
    navigate("/");
  };

  const finishSignIn = async (auth: Auth, user: User) => {
    if (!user.emailVerified) {
      await sendEmailVerification(user);
      await signOut(auth);
      setMessage("Verify your email using the link we sent, then sign in again.");
      return;
    }

    await user.getIdToken(true);
    await syncAccount.mutateAsync();
    await utils.auth.me.invalidate();
    navigate("/");
  };

  const runAuthAction = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (error) {
      setMessage(firebaseErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const auth = firebaseAuth;
    if (!auth) return;

    await runAuthAction(async () => {
      if (!familyOnly && mode === "create-account") {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await sendEmailVerification(credential.user);
        await signOut(auth);
        setMessage("We sent a verification link. Verify your email before signing in.");
        return;
      }

      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      await finishSignIn(auth, credential.user);
    });
  };

  const handleGoogleSignIn = async () => {
    const auth = firebaseAuth;
    if (!auth || familyOnly) return;
    await runAuthAction(async () => {
      const credential = await signInWithPopup(
        auth,
        new GoogleAuthProvider(),
      );
      await finishSignIn(auth, credential.user);
    });
  };

  const handlePasswordReset = async () => {
    const auth = firebaseAuth;
    if (!auth || !email.trim()) {
      setMessage("Enter your email address first.");
      return;
    }
    await runAuthAction(async () => {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage("If an account exists for that email, a reset link is on its way.");
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-100 to-white p-4">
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
            <>
              <Button className="w-full" onClick={() => handleDemoLogin()}>
                Enter Local Demo
              </Button>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => handleDemoLogin("admin")}
                >
                  Preview Admin Dashboard
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Sample preview only. This account has no access to real admin data.
                </p>
              </div>
            </>
          ) : !firebaseAuthConfigured ? (
            <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900" role="status">
              Firebase sign-in is not configured for this deployment.
            </p>
          ) : (
            <>
              {!familyOnly && (
                <>
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={handleGoogleSignIn}
                    disabled={busy}
                  >
                    Continue with Google
                  </Button>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="h-px flex-1 bg-border" />
                    <span>OR USE EMAIL</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                </>
              )}

              <form className="space-y-4" onSubmit={handleEmailSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                    minLength={mode === "create-account" ? 8 : undefined}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
                <Button className="w-full" type="submit" disabled={busy}>
                  {busy
                    ? "Please wait…"
                    : mode === "sign-in"
                      ? "Sign in"
                      : "Create account"}
                </Button>
              </form>

              <div className="flex items-center justify-between text-sm">
                {!familyOnly && (
                  <button
                    className="text-sky-700 underline underline-offset-4"
                    type="button"
                    onClick={() => {
                      setMessage("");
                      setMode(mode === "sign-in" ? "create-account" : "sign-in");
                    }}
                  >
                    {mode === "sign-in" ? "Create an account" : "Back to sign in"}
                  </button>
                )}
                {mode === "sign-in" && (
                  <button
                    className="text-sky-700 underline underline-offset-4"
                    type="button"
                    onClick={handlePasswordReset}
                    disabled={busy}
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              {message && (
                <p className="text-sm text-center text-muted-foreground" role="status">
                  {message}
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
