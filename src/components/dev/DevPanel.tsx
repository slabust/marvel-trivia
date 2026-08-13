"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import {
  DEV_ACCOUNTS,
  isDevPanelEnabled,
  type DevAccountId,
} from "@/lib/devAccounts";

export function DevPanel() {
  const enabled = isDevPanelEnabled();
  const { configured, loading, user, profile, signOut, refreshProfile } =
    useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!enabled) return null;

  const ensureAndSignIn = async (accountId: DevAccountId) => {
    if (!configured) {
      setMessage("Supabase not configured.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const account = DEV_ACCOUNTS[accountId];
    const supabase = createClient();

    const signIn = await supabase.auth.signInWithPassword({
      email: account.email,
      password: account.password,
    });

    if (!signIn.error) {
      setMessage(`Signed in as ${account.label}`);
      await refreshProfile();
      router.refresh();
      setBusy(false);
      return;
    }

    const signUp = await supabase.auth.signUp({
      email: account.email,
      password: account.password,
      options: {
        data: {
          full_name: account.displayName,
          name: account.displayName,
        },
      },
    });

    if (signUp.error) {
      setMessage(signUp.error.message);
      setBusy(false);
      return;
    }

    if (!signUp.data.session) {
      const retry = await supabase.auth.signInWithPassword({
        email: account.email,
        password: account.password,
      });
      if (retry.error) {
        setMessage(
          "Account created, but email confirmation is required. In Supabase → Auth → Providers → Email, turn off “Confirm email”, then try again.",
        );
        setBusy(false);
        return;
      }
    }

    setMessage(`Created & signed in as ${account.label}`);
    await refreshProfile();
    router.refresh();
    setBusy(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[100] font-sans">
      {open ? (
        <div className="w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-emerald-400/35 bg-[#0b1210]/95 p-3 text-xs text-white shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="font-black uppercase tracking-[0.25em] text-emerald-300">
              Dev Panel
            </p>
            <button
              type="button"
              className="rounded-lg px-2 py-1 text-white/50 hover:bg-white/10 hover:text-white"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>

          <div className="mb-3 space-y-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-[11px] text-white/65">
            <p>
              Path: <span className="text-white/90">{pathname}</span>
            </p>
            <p>
              Supabase:{" "}
              <span className={configured ? "text-emerald-300" : "text-red-300"}>
                {configured ? "configured" : "missing env"}
              </span>
            </p>
            <p>
              Session:{" "}
              {loading
                ? "…"
                : user
                  ? profile?.display_name || user.email || user.id.slice(0, 8)
                  : "signed out"}
            </p>
          </div>

          <div className="mb-3 grid grid-cols-2 gap-2">
            {(Object.keys(DEV_ACCOUNTS) as DevAccountId[]).map((id) => (
              <button
                key={id}
                type="button"
                disabled={busy || !configured}
                onClick={() => void ensureAndSignIn(id)}
                className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-2 py-2 font-semibold text-emerald-100 transition hover:bg-emerald-400/20 disabled:opacity-40"
              >
                {DEV_ACCOUNTS[id].label}
              </button>
            ))}
            <button
              type="button"
              disabled={busy || !user}
              onClick={() => {
                void (async () => {
                  setBusy(true);
                  await signOut();
                  setMessage("Signed out");
                  router.refresh();
                  setBusy(false);
                })();
              }}
              className="col-span-2 rounded-xl border border-white/15 bg-white/5 px-2 py-2 text-white/80 hover:bg-white/10 disabled:opacity-40"
            >
              Sign out
            </button>
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {[
              ["/", "Home"],
              ["/play", "Solo"],
              ["/challenge/new", "Challenge"],
              ["/leaderboard", "Boards"],
              ["/auth", "Auth"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] uppercase tracking-wider text-white/70 hover:border-white/25 hover:text-white"
              >
                {label}
              </Link>
            ))}
          </div>

          <p className="text-[10px] leading-relaxed text-white/40">
            Host: {DEV_ACCOUNTS.host.email}
            <br />
            Friend: {DEV_ACCOUNTS.friend.email}
            <br />
            First click creates the account if needed.
            <br />
            Tip: Supabase → Authentication → Providers → Email → disable
            “Confirm email” for instant local login.
          </p>

          {message ? (
            <p className="mt-2 rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-[11px] text-amber-200">
              {message}
            </p>
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-emerald-100 shadow-lg backdrop-blur hover:bg-emerald-500/30"
        >
          Dev
        </button>
      )}
    </div>
  );
}
