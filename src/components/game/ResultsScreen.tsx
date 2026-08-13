"use client";

import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { Check, Copy, RotateCcw, Share2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { GameResults } from "@/types/trivia";
import type { UniverseId } from "@/types/universe";
import { UNIVERSE_THEMES } from "@/types/universe";

interface ResultsScreenProps {
  results: GameResults;
  universe: UniverseId;
  onPlayAgain: () => void;
  onChangeUniverse?: () => void;
}

export function ResultsScreen({
  results,
  universe,
  onPlayAgain,
  onChangeUniverse,
}: ResultsScreenProps) {
  const theme = UNIVERSE_THEMES[universe];
  const [copied, setCopied] = useState(false);
  const accuracy =
    results.totalAnswered === 0
      ? 0
      : Math.round((results.correctCount / results.totalAnswered) * 100);

  const categoryLabels = theme.categories;

  useEffect(() => {
    const colors = [theme.primary, theme.accent, theme.tertiary, "#ffffff"];
    if (results.rank === theme.ranks.top) {
      const end = Date.now() + 1800;
      const frame = () => {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors,
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors,
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      };
      frame();
    } else if (results.rank === theme.ranks.mid) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.65 },
        colors: [theme.primary, theme.accent],
      });
    }
  }, [results.rank, theme]);

  const shareText = [
    `Super Trivia (${theme.name}) — ${results.rank}`,
    `Score: ${results.score}`,
    `Accuracy: ${accuracy}% (${results.correctCount}/${results.totalAnswered})`,
    `Best streak: ${results.streakBest}`,
    `Avg response: ${(results.avgResponseMs / 1000).toFixed(1)}s`,
  ].join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 py-10 md:py-14">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-8 text-center"
      >
        <p
          className="mb-2 text-xs font-semibold uppercase tracking-[0.4em]"
          style={{ color: `${theme.accent}cc` }}
        >
          Mission Debrief · {theme.name}
        </p>
        <h1 className="brand-title text-4xl font-black uppercase text-white md:text-5xl">
          {results.rank}
        </h1>
        <p className="mt-3 text-white/60">
          Final score{" "}
          <span className="font-bold" style={{ color: theme.accent }}>
            {results.score}
          </span>{" "}
          · {accuracy}% accuracy
        </p>
      </motion.div>

      <Card glow="gold" className="space-y-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Correct", value: `${results.correctCount}` },
            { label: "Answered", value: `${results.totalAnswered}` },
            { label: "Best Streak", value: `${results.streakBest}` },
            {
              label: "Avg Speed",
              value: `${(results.avgResponseMs / 1000).toFixed(1)}s`,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-center"
            >
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                {stat.label}
              </div>
              <div className="mt-1 text-xl font-bold text-white">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-white/70">
            Category Breakdown
          </h2>
          <div className="space-y-2">
            {results.categoryStats.length === 0 ? (
              <p className="text-sm text-white/50">No category data.</p>
            ) : (
              results.categoryStats.map((c) => {
                const pct =
                  c.total === 0 ? 0 : Math.round((c.correct / c.total) * 100);
                return (
                  <div
                    key={c.category}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"
                  >
                    <span className="text-sm text-white/80">
                      {categoryLabels[c.category]}
                    </span>
                    <Badge tone={pct >= 70 ? "gold" : "slate"}>
                      {c.correct}/{c.total} · {pct}%
                    </Badge>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-white/70">
            Missed Questions
          </h2>
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {results.answers.filter((a) => !a.correct).length === 0 ? (
              <p className="text-sm text-emerald-300">
                Perfect run — no misses logged.
              </p>
            ) : (
              results.answers
                .filter((a) => !a.correct)
                .map((a) => (
                  <div
                    key={`${a.questionId}-${a.prompt}`}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"
                  >
                    <div className="mb-1 flex items-center gap-2 text-xs text-white/45">
                      <X
                        className="h-3 w-3"
                        style={{ color: theme.primary }}
                      />
                      {categoryLabels[a.category]}
                    </div>
                    <p className="text-sm text-white/85">{a.prompt}</p>
                    <p className="mt-1 text-xs text-emerald-300/90">
                      <Check className="mr-1 inline h-3 w-3" />
                      {a.options[a.correctIndex]}
                    </p>
                  </div>
                ))
            )}
          </div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" glow className="flex-1 btn-universe" onClick={onPlayAgain}>
            <RotateCcw className="h-4 w-4" />
            Play Again
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="flex-1"
            onClick={handleCopy}
          >
            {copied ? (
              <Copy className="h-4 w-4" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            {copied ? "Copied!" : "Copy Score Card"}
          </Button>
        </div>
        {onChangeUniverse ? (
          <button
            type="button"
            onClick={onChangeUniverse}
            className="w-full text-center text-xs font-semibold uppercase tracking-[0.28em] text-white/40 transition hover:text-white/70"
          >
            Switch Universe
          </button>
        ) : null}
      </Card>
    </div>
  );
}
