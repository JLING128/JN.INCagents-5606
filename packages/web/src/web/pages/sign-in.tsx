import { useState } from "react";
import { useLocation } from "wouter";
import { Video, Loader2 } from "lucide-react";
import { authClient, signInWithMicrosoft } from "../lib/auth";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

export default function SignInPage() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result =
      mode === "sign-in"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ email, password, name });
    setLoading(false);
    if (result.error) {
      setError(result.error.message || "Something went wrong");
      return;
    }
    navigate("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0F19] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#242B41] bg-[#141A2A] p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-[#5B8CFF]">
            <Video className="size-5 text-white" />
          </div>
          <span className="text-lg font-semibold text-white">Meeting Copilot</span>
        </div>

        <h1 className="mb-1 text-xl font-semibold text-white">
          {mode === "sign-in" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mb-6 text-sm text-[#8B93A7]">
          {mode === "sign-in" ? "Sign in to your meeting workspace." : "Set up your meeting workspace in seconds."}
        </p>

        <Button
          type="button"
          variant="outline"
          className="mb-4 w-full border-[#242B41] bg-[#1C2338] text-white hover:bg-[#242B41]"
          onClick={async () => {
            const result = await signInWithMicrosoft();
            if (result.error) setError(result.error.message || "Microsoft sign-in failed");
          }}
        >
          <MicrosoftLogo /> Continue with Microsoft
        </Button>

        <div className="mb-4 flex items-center gap-2 text-xs text-[#8B93A7]">
          <div className="h-px flex-1 bg-[#242B41]" />
          or
          <div className="h-px flex-1 bg-[#242B41]" />
        </div>

        <form onSubmit={submit} className="flex flex-col gap-3">
          {mode === "sign-up" && (
            <Input
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border-[#242B41] bg-[#1C2338] text-white placeholder:text-[#8B93A7]"
              required
            />
          )}
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border-[#242B41] bg-[#1C2338] text-white placeholder:text-[#8B93A7]"
            required
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border-[#242B41] bg-[#1C2338] text-white placeholder:text-[#8B93A7]"
            required
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" disabled={loading} className="mt-1">
            {loading && <Loader2 className="size-4 animate-spin" />}
            {mode === "sign-in" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[#8B93A7]">
          {mode === "sign-in" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            className="font-medium text-[#5B8CFF] hover:underline"
            onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}
          >
            {mode === "sign-in" ? "Sign up" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}

function MicrosoftLogo() {
  return (
    <svg width="16" height="16" viewBox="0 0 21 21" fill="none">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}
