"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  glow?: "crimson" | "gold" | "purple" | "none";
}

const glowMap = {
  crimson: "shadow-[0_0_40px_rgba(230,36,41,0.15)] border-[#E62429]/30",
  gold: "shadow-[0_0_40px_rgba(255,215,0,0.12)] border-[#FFD700]/25",
  purple: "shadow-[0_0_40px_rgba(138,43,226,0.15)] border-[#8A2BE2]/30",
  none: "border-white/10",
};

export function Card({ children, className = "", glow = "none" }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={`glass-panel rounded-2xl border p-6 md:p-8 ${glowMap[glow]} ${className}`}
    >
      {children}
    </motion.div>
  );
}
