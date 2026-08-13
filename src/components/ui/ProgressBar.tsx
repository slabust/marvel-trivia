"use client";

import { motion } from "framer-motion";

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  dangerThreshold?: number;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  dangerThreshold = 0.3,
  className = "",
}: ProgressBarProps) {
  const ratio = Math.max(0, Math.min(1, value / max));
  const danger = ratio <= dangerThreshold;

  return (
    <div className={`w-full ${className}`}>
      {label ? (
        <div className="mb-1.5 flex items-center justify-between text-xs text-white/60">
          <span>{label}</span>
          <span className={danger ? "text-[#E62429]" : "text-[#FFD700]"}>
            {Math.ceil(value)}
          </span>
        </div>
      ) : null}
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className={`h-full rounded-full ${
            danger
              ? "bg-gradient-to-r from-[#E62429] to-[#ff6b6f]"
              : "bg-gradient-to-r from-[#FFD700] to-[#E62429]"
          }`}
          initial={false}
          animate={{ width: `${ratio * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}
