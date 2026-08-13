"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface ImageBlurQuestionProps {
  imageUrl: string;
  alt: string;
  /** 0 = fully clear, 1 = max blur */
  blurAmount: number;
  hintActive?: boolean;
  /** Slightly lighter blur for emblem rounds */
  mode?: "deblur" | "emblem";
}

export function ImageBlurQuestion({
  imageUrl,
  alt,
  blurAmount,
  hintActive = false,
  mode = "deblur",
}: ImageBlurQuestionProps) {
  const maxBlur = mode === "emblem" ? 8 : 12;
  const clamped = Math.max(0, Math.min(1, blurAmount));
  // Keep a readable silhouette — never go full fog
  const px = Math.round(clamped * maxBlur);
  const eased = hintActive ? Math.max(0, px - 5) : px;
  const brightness = 1.08 + (1 - clamped) * 0.08;

  return (
    <div className="relative mb-5 overflow-hidden rounded-2xl border border-white/15 bg-[#1a2233]">
      <motion.div
        animate={{
          filter: `blur(${eased}px) brightness(${brightness}) contrast(1.08) saturate(1.15)`,
        }}
        transition={{ duration: 0.35 }}
        className="relative aspect-[16/10] w-full"
        style={{ transform: "scale(1.12)" }}
      >
        <Image
          src={imageUrl}
          alt={alt}
          fill
          unoptimized
          priority
          className="object-cover object-center"
          sizes="(max-width: 768px) 100vw, 768px"
        />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0E14]/35 via-transparent to-transparent" />
      <div className="absolute bottom-3 left-3 z-20 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/75 backdrop-blur-sm">
        Optical scan · blur {eased}px
      </div>
    </div>
  );
}
