"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

/**
 * BACKUP COPY of the original rising particle field.
 * The live version lives in ParticleField.tsx (used during gameplay).
 * This file is kept for easy rollback of the classic HUD animation.
 */
export function ParticleFieldBackup() {
  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        size: 2 + (i % 4),
        delay: (i % 10) * 0.4,
        duration: 8 + (i % 7),
        color:
          i % 3 === 0
            ? "rgba(230,36,41,0.55)"
            : i % 3 === 1
              ? "rgba(255,215,0,0.4)"
              : "rgba(138,43,226,0.35)",
      })),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 8px ${p.color}`,
          }}
          initial={{ y: "110vh", opacity: 0 }}
          animate={{ y: "-10vh", opacity: [0, 1, 0.2, 0] }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}
