"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";

export function SiteHeader() {
  const { configured, loading, user, profile, signOut } = useAuth();

  return (
    <header className="relative z-20 flex items-center justify-between gap-4 px-4 py-5 md:px-8">
      <Link
        href="/"
        className="text-sm font-black uppercase tracking-[0.35em] text-white/90 transition hover:text-white"
      >
        Super Trivia
      </Link>
      <div className="flex items-center gap-2 md:gap-3">
        {!configured ? null : loading ? (
          <span className="text-xs uppercase tracking-[0.2em] text-white/35">
            …
          </span>
        ) : user ? (
          <>
            <span className="hidden max-w-[10rem] truncate text-xs text-white/55 sm:inline">
              {profile?.display_name ?? user.email}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void signOut();
              }}
            >
              Sign out
            </Button>
          </>
        ) : (
          <Link href="/auth">
            <Button variant="secondary" size="sm">
              Sign in
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
