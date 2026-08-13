"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ParticleField } from "@/components/ui/ParticleField";
import { getLeaderboardAction } from "@/lib/actions/challenges";
import type { UniverseId } from "@/types/universe";

type BoardRow = {
  userId: string;
  display_name: string;
  score: number;
  accuracy: number;
  streak_best: number;
  universe: string;
  wins: number;
  losses: number;
};

export function LeaderboardView() {
  const router = useRouter();
  const { configured, loading, user } = useAuth();
  const [universe, setUniverse] = useState<UniverseId | "all">("all");
  const [board, setBoard] = useState<BoardRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!loading && configured && !user) {
      router.replace("/auth?next=/leaderboard");
    }
  }, [loading, configured, user, router]);

  useEffect(() => {
    if (!user || !configured) {
      setBusy(false);
      return;
    }
    let cancelled = false;
    setBusy(true);
    void (async () => {
      const res = await getLeaderboardAction(
        universe === "all" ? undefined : universe,
      );
      if (cancelled) return;
      if ("error" in res && res.error) {
        setError(res.error);
        setBoard([]);
      } else if ("board" in res && res.board) {
        setBoard(res.board);
        setError(null);
      }
      setBusy(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, configured, universe]);

  if (!configured) {
    return (
      <Shell>
        <Card className="mx-auto max-w-lg space-y-3 text-sm text-white/70">
          <p>Leaderboards need Supabase configured.</p>
          <Link href="/" className="text-[#FFD700] underline">
            Back home
          </Link>
        </Card>
      </Shell>
    );
  }

  if (loading || !user) {
    return (
      <Shell>
        <p className="text-center text-sm text-white/50">Checking account…</p>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-white/45">
            Account only
          </p>
          <h1 className="mt-3 text-4xl font-black uppercase text-white md:text-5xl">
            Leaderboards
          </h1>
          <p className="mt-2 text-sm text-white/50">
            Best solo scores plus challenge win / loss.
          </p>
        </motion.div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {(
            [
              ["all", "All"],
              ["marvel", "Marvel"],
              ["dc", "DC"],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              size="sm"
              variant={universe === id ? "primary" : "ghost"}
              className={universe === id ? "btn-universe" : ""}
              onClick={() => setUniverse(id)}
            >
              {label}
            </Button>
          ))}
        </div>

        <Card className="mt-8 overflow-hidden p-0">
          {busy ? (
            <p className="px-6 py-10 text-center text-sm text-white/50">
              Loading…
            </p>
          ) : error ? (
            <p className="px-6 py-10 text-center text-sm text-[#ff6b6f]">{error}</p>
          ) : board.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-white/50">
              No scores yet. Finish a signed-in solo run or a challenge.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-[0.2em] text-white/40">
                    <th className="px-4 py-3 font-medium">#</th>
                    <th className="px-4 py-3 font-medium">Player</th>
                    <th className="px-4 py-3 font-medium">Best</th>
                    <th className="px-4 py-3 font-medium">Acc</th>
                    <th className="px-4 py-3 font-medium">W–L</th>
                  </tr>
                </thead>
                <tbody>
                  {board.map((row, i) => (
                    <tr
                      key={row.userId}
                      className="border-b border-white/5 text-white/80"
                    >
                      <td className="px-4 py-3 text-white/40">{i + 1}</td>
                      <td className="px-4 py-3 font-semibold text-white">
                        {row.display_name}
                        <span className="ml-2 text-[10px] uppercase tracking-wider text-white/35">
                          {row.universe}
                        </span>
                      </td>
                      <td className="px-4 py-3">{row.score}</td>
                      <td className="px-4 py-3">{Math.round(row.accuracy)}%</td>
                      <td className="px-4 py-3">
                        {row.wins}–{row.losses}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="mt-6 text-center">
          <Link href="/">
            <Button variant="secondary">Home</Button>
          </Link>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="hud-grid" />
      <div className="hud-vignette" />
      <ParticleField />
      <SiteHeader />
      <div className="relative z-10">{children}</div>
    </main>
  );
}
