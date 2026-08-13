"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Flame, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";

interface ScoreHeaderProps {
  score: number;
  streak: number;
  multiplier: number;
  progressLabel: string;
  timeLeft: number;
  timerEnabled: boolean;
  timerSeconds: number;
  pointsPopup: number | null;
  onRetire?: () => void;
  showRetire?: boolean;
}

export function ScoreHeader({
  score,
  streak,
  multiplier,
  progressLabel,
  timeLeft,
  timerEnabled,
  timerSeconds,
  pointsPopup,
  onRetire,
  showRetire,
}: ScoreHeaderProps) {
  return (
    <div className="relative z-10 mx-auto mb-4 w-full max-w-3xl px-4">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E62429]/20 text-[#E62429]">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-white/45">
              Score
            </div>
            <div className="text-xl font-bold text-white">{score}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge tone={streak >= 3 ? "gold" : "slate"}>
            <Flame className="h-3 w-3" />
            {streak} streak
          </Badge>
          <Badge tone={multiplier >= 2 ? "crimson" : "purple"}>
            {multiplier.toFixed(1)}x
          </Badge>
          <Badge tone="slate">{progressLabel}</Badge>
        </div>

        {showRetire && onRetire ? (
          <button
            type="button"
            onClick={onRetire}
            className="text-xs uppercase tracking-wider text-white/50 hover:text-[#FFD700]"
          >
            End run
          </button>
        ) : null}
      </div>

      {timerEnabled ? (
        <div className="mt-3">
          <ProgressBar
            value={timeLeft}
            max={timerSeconds}
            label="Temporal window"
            dangerThreshold={0.35}
          />
        </div>
      ) : null}

      <AnimatePresence>
        {pointsPopup ? (
          <motion.div
            key={pointsPopup}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: -8, scale: 1.05 }}
            exit={{ opacity: 0, y: -24 }}
            className="pointer-events-none absolute right-8 top-2 text-lg font-black text-[#FFD700]"
          >
            +{pointsPopup}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
