"use client";

import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { ChallengeRunView } from "@/lib/actions/challenges";
import type { UniverseId } from "@/types/universe";
import { UNIVERSE_THEMES } from "@/types/universe";

interface ChallengeResultsProps {
  universe: UniverseId;
  runs: ChallengeRunView[];
  code: string;
}

export function ChallengeResults({
  universe,
  runs,
  code,
}: ChallengeResultsProps) {
  const theme = UNIVERSE_THEMES[universe];
  const sorted = [...runs].sort((a, b) => b.score - a.score);
  const [first, second] = sorted;
  const tie = first && second && first.score === second.score;

  useEffect(() => {
    if (!first || tie) return;
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.65 },
      colors: [theme.primary, theme.accent, "#ffffff"],
    });
  }, [first, tie, theme.accent, theme.primary]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.4em]"
          style={{ color: theme.accent }}
        >
          Challenge {code}
        </p>
        <h1 className="mt-3 text-4xl font-black uppercase text-white md:text-5xl">
          {tie ? "Dead heat" : `${first.display_name} wins`}
        </h1>
        <p className="mt-2 text-sm text-white/50">
          Same locked questions. Head-to-head results.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {sorted.map((run, i) => (
          <Card
            key={run.id}
            className={`space-y-3 ${i === 0 && !tie ? "border-[color:var(--universe-primary)]/50" : ""}`}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-white/40">
              {i === 0 && !tie ? "Winner" : i === 0 && tie ? "Tied" : "Runner-up"}
            </p>
            <h2 className="text-2xl font-black text-white">{run.display_name}</h2>
            <Stat label="Score" value={String(run.score)} />
            <Stat
              label="Accuracy"
              value={`${
                run.total_answered === 0
                  ? 0
                  : Math.round((run.correct_count / run.total_answered) * 100)
              }%`}
            />
            <Stat label="Best streak" value={String(run.streak_best)} />
            <Stat
              label="Avg speed"
              value={`${(run.avg_response_ms / 1000).toFixed(1)}s`}
            />
          </Card>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/challenge/new">
          <Button glow className="btn-universe">
            Rematch
          </Button>
        </Link>
        <Link href="/">
          <Button variant="secondary">Home</Button>
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between border-t border-white/10 pt-2 text-sm">
      <span className="text-white/45">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}
