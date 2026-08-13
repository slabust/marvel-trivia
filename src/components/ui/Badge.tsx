import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  tone?: "crimson" | "gold" | "purple" | "slate";
  className?: string;
}

const tones = {
  crimson: "bg-[#E62429]/15 text-[#ff6b6f] border-[#E62429]/40",
  gold: "bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/35",
  purple: "bg-[#8A2BE2]/15 text-[#c9a0ff] border-[#8A2BE2]/40",
  slate: "bg-white/5 text-white/70 border-white/15",
};

export function Badge({
  children,
  tone = "slate",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
