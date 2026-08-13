"use client";

import { motion } from "framer-motion";
import type { UniverseId } from "@/types/universe";
import { UNIVERSE_THEMES } from "@/types/universe";

interface UniverseSelectProps {
  onSelect: (universe: UniverseId) => void;
}

export function UniverseSelect({ onSelect }: UniverseSelectProps) {
  const marvel = UNIVERSE_THEMES.marvel;
  const dc = UNIVERSE_THEMES.dc;

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-4 py-12 md:py-16">
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="mb-10 text-center md:mb-14"
      >
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.5em] text-white/45">
          Choose your universe
        </p>
        <h1 className="text-5xl font-black uppercase tracking-tight text-white md:text-7xl">
          Super
          <span className="mt-1 block bg-gradient-to-r from-[#E62429] via-white to-[#0476F2] bg-clip-text text-transparent">
            Trivia
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-sm text-white/55 md:text-base">
          Two universes. One trivia arena. Pick a side and prove you belong.
        </p>
      </motion.header>

      <div className="grid gap-5 md:grid-cols-2 md:gap-7">
        <UniversePanel
          universe="marvel"
          name={marvel.name}
          tagline={marvel.tagline}
          delay={0.12}
          onSelect={onSelect}
          palette={{
            glow: "rgba(230, 36, 41, 0.45)",
            border: "rgba(230, 36, 41, 0.55)",
            washFrom: "rgba(230, 36, 41, 0.42)",
            washTo: "rgba(255, 215, 0, 0.12)",
            badge: marvel.accent,
          }}
          mark="MARVEL"
        />
        <UniversePanel
          universe="dc"
          name={dc.name}
          tagline={dc.tagline}
          delay={0.22}
          onSelect={onSelect}
          palette={{
            glow: "rgba(4, 118, 242, 0.45)",
            border: "rgba(4, 118, 242, 0.55)",
            washFrom: "rgba(4, 118, 242, 0.4)",
            washTo: "rgba(254, 203, 0, 0.14)",
            badge: dc.accent,
          }}
          mark="DC"
        />
      </div>
    </div>
  );
}

function UniversePanel({
  universe,
  name,
  tagline,
  delay,
  onSelect,
  palette,
  mark,
}: {
  universe: UniverseId;
  name: string;
  tagline: string;
  delay: number;
  onSelect: (universe: UniverseId) => void;
  palette: {
    glow: string;
    border: string;
    washFrom: string;
    washTo: string;
    badge: string;
  };
  mark: string;
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6, scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(universe)}
      className="group relative overflow-hidden rounded-[28px] border text-left outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      style={{
        borderColor: palette.border,
        boxShadow: `0 0 0 1px rgba(255,255,255,0.04), 0 24px 80px ${palette.glow}`,
      }}
    >
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: `
            radial-gradient(900px 420px at 20% 0%, ${palette.washFrom}, transparent 60%),
            radial-gradient(700px 380px at 90% 100%, ${palette.washTo}, transparent 55%),
            linear-gradient(160deg, rgba(10,12,18,0.92), rgba(8,10,16,0.98))
          `,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative flex min-h-[320px] flex-col justify-between p-7 md:min-h-[420px] md:p-9">
        <div>
          <span
            className="inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.35em]"
            style={{ color: palette.badge, background: `${palette.badge}18` }}
          >
            Universe
          </span>
          <div className="mt-8 overflow-hidden">
            <motion.span
              className="block text-[clamp(3.5rem,10vw,5.5rem)] font-black uppercase leading-none tracking-[-0.04em] text-white"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: delay + 0.15, duration: 0.5 }}
            >
              {mark}
            </motion.span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60 md:text-base">
            {tagline}
          </p>
        </div>

        <div className="mt-10 flex items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.28em] text-white/40 transition group-hover:text-white/70">
            Enter {name}
          </span>
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border text-lg text-white transition group-hover:translate-x-1"
            style={{
              borderColor: palette.border,
              background: `${palette.washFrom}`,
            }}
            aria-hidden
          >
            →
          </span>
        </div>
      </div>
    </motion.button>
  );
}
