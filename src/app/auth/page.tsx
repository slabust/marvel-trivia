"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ParticleField } from "@/components/ui/ParticleField";
import { useAuth } from "@/components/auth/AuthProvider";

function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const { configured, signInWithPassword, signUp, signInWithGoogle } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err =
      mode === "signin"
        ? await signInWithPassword(email, password)
        : await signUp(email, password, displayName || email.split("@")[0]);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    router.push(next);
    router.refresh();
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="hud-grid" />
      <div className="hud-vignette" />
      <ParticleField />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-[0.45em] text-white/45">
          Super Trivia
        </p>
        <h1 className="mb-8 text-center text-4xl font-black uppercase text-white">
          {mode === "signin" ? "Sign In" : "Create Account"}
        </h1>

        {!configured ? (
          <Card className="space-y-3 text-sm text-white/70">
            <p>Supabase is not configured yet.</p>
            <p>
              Add <code className="text-[#FFD700]">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="text-[#FFD700]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (or{" "}
              <code className="text-[#FFD700]">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>) to{" "}
              <code className="text-[#FFD700]">.env.local</code>, then run{" "}
              <code className="text-[#FFD700]">supabase/schema.sql</code> in your project.
            </p>
            <Link href="/" className="text-[#FFD700] underline">
              Back home
            </Link>
          </Card>
        ) : (
          <Card className="space-y-5">
            <form onSubmit={onSubmit} className="space-y-3">
              {mode === "signup" ? (
                <input
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  placeholder="Display name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              ) : null}
              <input
                type="email"
                required
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                type="password"
                required
                minLength={6}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error ? <p className="text-sm text-[#ff6b6f]">{error}</p> : null}
              <Button type="submit" size="lg" glow className="w-full btn-universe" disabled={busy}>
                {busy ? "Working..." : mode === "signin" ? "Sign In" : "Sign Up"}
              </Button>
            </form>

            <Button
              variant="secondary"
              className="w-full"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const err = await signInWithGoogle();
                setBusy(false);
                if (err) setError(err);
              }}
            >
              Continue with Google
            </Button>

            <button
              type="button"
              className="w-full text-center text-xs uppercase tracking-[0.25em] text-white/50 hover:text-white/80"
              onClick={() => {
                setMode((m) => (m === "signin" ? "signup" : "signin"));
                setError(null);
              }}
            >
              {mode === "signin" ? "Need an account? Sign up" : "Have an account? Sign in"}
            </button>

            <Link
              href="/"
              className="block text-center text-xs uppercase tracking-[0.25em] text-white/35 hover:text-white/60"
            >
              Back home
            </Link>
          </Card>
        )}
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0b0e14]" />}>
      <AuthForm />
    </Suspense>
  );
}
