"use client";

import { Bot, Clock3, Sparkles } from "lucide-react";
import type { PowerUpState } from "@/types/trivia";

interface PowerUpsProps {
  powerUps: PowerUpState;
  timerEnabled: boolean;
  disabled?: boolean;
  labels?: {
    eliminate: string;
    time: string;
    hint: string;
  };
  onThanosSnap: () => void;
  onTimeStone: () => void;
  onJarvisHint: () => void;
}

export function PowerUps({
  powerUps,
  timerEnabled,
  disabled,
  labels,
  onThanosSnap,
  onTimeStone,
  onJarvisHint,
}: PowerUpsProps) {
  const handlers = {
    onThanosSnap,
    onTimeStone,
    onJarvisHint,
  };

  const items = [
    {
      key: "thanosSnap" as const,
      label: labels?.eliminate ?? "Thanos Snap",
      desc: "Remove 2 wrong answers",
      emoji: "🤌",
      icon: Sparkles,
      action: "onThanosSnap" as const,
    },
    {
      key: "timeStone" as const,
      label: labels?.time ?? "Time Stone",
      desc: "Reset to 15s",
      emoji: "⏱️",
      icon: Clock3,
      action: "onTimeStone" as const,
    },
    {
      key: "jarvisHint" as const,
      label: labels?.hint ?? "Hint",
      desc: "Context clue",
      emoji: "🤖",
      icon: Bot,
      action: "onJarvisHint" as const,
    },
  ];

  return (
    <div className="mx-auto mt-4 grid w-full max-w-3xl grid-cols-1 gap-2 px-4 sm:grid-cols-3">
      {items.map((item) => {
        const available = powerUps[item.key];
        const locked = item.key === "timeStone" && !timerEnabled;
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            disabled={!available || disabled || locked}
            onClick={handlers[item.action]}
            className="glass-panel flex items-center gap-3 rounded-xl border border-white/10 px-3 py-3 text-left transition hover:border-[color:var(--universe-accent,#FFD700)]/35 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <span className="text-xl">{item.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                <Icon className="h-3.5 w-3.5 text-[color:var(--universe-accent,#FFD700)]" />
                {item.label}
              </div>
              <div className="truncate text-[11px] text-white/50">
                {locked ? "Timer disabled" : item.desc}
              </div>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-white/40">
              {available && !locked ? "Ready" : "Used"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
