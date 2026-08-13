"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps {
  children: ReactNode;
  variant?: Variant;
  glow?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-[#E62429] to-[#b31217] text-white border border-[#E62429]/60 shadow-[0_0_24px_rgba(230,36,41,0.35)]",
  secondary:
    "bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/40 hover:bg-[#FFD700]/20",
  ghost:
    "bg-white/5 text-white/90 border border-white/10 hover:bg-white/10 hover:border-white/25",
  danger:
    "bg-[#8A2BE2]/15 text-[#d6a8ff] border border-[#8A2BE2]/50 hover:bg-[#8A2BE2]/25",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-8 py-4 text-base tracking-[0.2em] uppercase font-semibold",
};

export function Button({
  children,
  variant = "primary",
  glow = false,
  size = "md",
  className = "",
  disabled,
  type = "button",
  onClick,
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileHover={disabled ? undefined : { scale: 1.03 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`relative inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${sizes[size]} ${glow ? "assemble-glow" : ""} ${className}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
}
