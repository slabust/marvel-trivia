"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useMemo, useState } from "react";

const SCENES = [
  {
    src: "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=1400&q=85",
    glow: "rgba(220,38,38,0.55)",
  },
  {
    src: "https://images.unsplash.com/photo-1608889175250-c3b0c1667d3a?auto=format&fit=crop&w=1400&q=85",
    glow: "rgba(251,191,36,0.45)",
  },
  {
    src: "https://images.unsplash.com/photo-1608889335941-32ac5f2041b9?auto=format&fit=crop&w=1400&q=85",
    glow: "rgba(239,68,68,0.5)",
  },
  {
    src: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=1400&q=85",
    glow: "rgba(147,51,234,0.5)",
  },
  {
    src: "https://images.unsplash.com/photo-1534809027769-b00d750a6bac?auto=format&fit=crop&w=1400&q=85",
    glow: "rgba(59,130,246,0.45)",
  },
  {
    src: "https://images.unsplash.com/photo-1608889175123-8ee362201f81?auto=format&fit=crop&w=1400&q=85",
    glow: "rgba(37,99,235,0.5)",
  },
  {
    src: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=85",
    glow: "rgba(168,85,247,0.5)",
  },
  {
    src: "https://images.unsplash.com/photo-1551269901-5c5e14c25df7?auto=format&fit=crop&w=1400&q=85",
    glow: "rgba(34,197,94,0.4)",
  },
];

interface MarvelLogoIntroProps {
  active?: boolean;
  onIntroComplete?: () => void;
}

export function MarvelLogoIntro({
  active = true,
  onIntroComplete,
}: MarvelLogoIntroProps) {
  const reactId = useId().replace(/:/g, "");
  const maskId = `marvel-letter-mask-${reactId}`;
  const sheenId = `metal-sheen-${reactId}`;
  const brushId = `brushed-${reactId}`;

  const [sceneIndex, setSceneIndex] = useState(0);
  const [phase, setPhase] = useState<"intro" | "settle">("intro");

  const sparks = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        x: 10 + ((i * 37) % 80),
        y: 20 + ((i * 53) % 60),
        delay: (i % 8) * 0.25,
        size: 1 + (i % 3),
      })),
    [],
  );

  useEffect(() => {
    if (!active) return;
    const cut = window.setInterval(() => {
      setSceneIndex((i) => (i + 1) % SCENES.length);
    }, 420);
    const settle = window.setTimeout(() => {
      setPhase("settle");
      onIntroComplete?.();
    }, 5200);
    return () => {
      window.clearInterval(cut);
      window.clearTimeout(settle);
    };
  }, [active, onIntroComplete]);

  if (!active) return null;

  const glow = SCENES[sceneIndex]?.glow ?? "rgba(230,36,41,0.4)";
  const settled = phase === "settle";

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden bg-black">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 60%, #1a0a0c 0%, #050506 55%, #000 100%)",
        }}
      />

      <motion.div
        className="absolute inset-0"
        animate={{
          background: `radial-gradient(ellipse at 50% 45%, ${glow}, transparent 55%)`,
        }}
        transition={{ duration: 0.35 }}
      />

      {sparks.map((s) => (
        <motion.span
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            boxShadow: "0 0 6px rgba(255,255,255,0.8)",
          }}
          animate={{ opacity: [0, 1, 0], y: [0, -18, -36], x: [0, 4, -2] }}
          transition={{
            duration: 2.4,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeOut",
          }}
        />
      ))}

      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ perspective: "1100px" }}
      >
        <motion.div
          className="relative w-[min(96vw,920px)]"
          initial={{
            rotateX: 28,
            rotateY: -18,
            rotateZ: -2,
            scale: 1.35,
            y: 80,
            opacity: 0,
          }}
          animate={
            settled
              ? {
                  rotateX: 18,
                  rotateY: -10,
                  rotateZ: -1,
                  scale: 0.85,
                  y: -40,
                  opacity: 0,
                }
              : {
                  rotateX: [28, 18, 22, 20],
                  rotateY: [-18, -8, -14, -10],
                  rotateZ: -2,
                  scale: [1.35, 1.05, 1.1, 1.08],
                  y: [80, 10, 20, 12],
                  opacity: 1,
                }
          }
          transition={
            settled
              ? { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
              : { duration: 5.0, ease: "easeInOut" }
          }
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            className="absolute -bottom-10 left-[8%] right-[8%] h-16 rounded-[100%] opacity-40 blur-2xl"
            style={{ background: glow }}
          />

          <div
            className="marvel-metal-slab relative aspect-[2.55/1] w-full overflow-hidden rounded-[6px]"
            style={{
              boxShadow: `
                0 30px 80px rgba(0,0,0,0.75),
                0 0 0 1px rgba(255,255,255,0.06),
                inset 0 1px 0 rgba(255,255,255,0.12)
              `,
            }}
          >
            <div className="absolute inset-0">
              <AnimatePresence mode="sync">
                <motion.img
                  key={SCENES[sceneIndex].src}
                  src={SCENES[sceneIndex].src}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ opacity: 0, scale: 1.12 }}
                  animate={{ opacity: 1, scale: 1.02 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  draggable={false}
                />
              </AnimatePresence>
              <motion.div
                className="absolute inset-0 mix-blend-screen"
                animate={{
                  background: [
                    "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)",
                    "linear-gradient(105deg, transparent 10%, rgba(255,255,255,0.12) 30%, transparent 45%)",
                  ],
                  x: ["-20%", "20%"],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  repeatType: "mirror",
                }}
              />
            </div>

            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 1000 390"
              preserveAspectRatio="none"
              aria-hidden
            >
              <defs>
                <mask id={maskId}>
                  <rect width="1000" height="390" fill="white" />
                  <text
                    x="500"
                    y="255"
                    textAnchor="middle"
                    fill="black"
                    fontFamily="Arial Black, Impact, Haettenschweiler, sans-serif"
                    fontSize="210"
                    fontWeight="900"
                    letterSpacing="-8"
                  >
                    MARVEL
                  </text>
                </mask>
                <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2a2d33" />
                  <stop offset="35%" stopColor="#121417" />
                  <stop offset="70%" stopColor="#1c1f25" />
                  <stop offset="100%" stopColor="#0a0b0d" />
                </linearGradient>
                <pattern
                  id={brushId}
                  patternUnits="userSpaceOnUse"
                  width="4"
                  height="4"
                >
                  <rect width="4" height="4" fill="#14161a" />
                  <rect width="1" height="4" fill="rgba(255,255,255,0.035)" />
                </pattern>
              </defs>

              <rect
                width="1000"
                height="390"
                fill={`url(#${sheenId})`}
                mask={`url(#${maskId})`}
              />
              <rect
                width="1000"
                height="390"
                fill={`url(#${brushId})`}
                mask={`url(#${maskId})`}
                opacity="0.9"
              />

              <text
                x="500"
                y="255"
                textAnchor="middle"
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="3"
                fontFamily="Arial Black, Impact, Haettenschweiler, sans-serif"
                fontSize="210"
                fontWeight="900"
                letterSpacing="-8"
              >
                MARVEL
              </text>
              <text
                x="500"
                y="258"
                textAnchor="middle"
                fill="none"
                stroke="rgba(0,0,0,0.65)"
                strokeWidth="6"
                fontFamily="Arial Black, Impact, Haettenschweiler, sans-serif"
                fontSize="210"
                fontWeight="900"
                letterSpacing="-8"
                opacity="0.55"
              >
                MARVEL
              </text>
            </svg>

            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-black/40" />

            <motion.div
              className="pointer-events-none absolute inset-0 mix-blend-soft-light"
              animate={{ opacity: [0.25, 0.5, 0.3] }}
              transition={{ duration: 0.42, repeat: Infinity }}
              style={{
                background: `radial-gradient(ellipse at 50% 55%, ${glow}, transparent 60%)`,
              }}
            />
          </div>

          <motion.p
            className="mt-5 text-center text-[11px] font-semibold uppercase tracking-[0.55em] text-white/80 sm:text-sm"
            initial={{ opacity: 0 }}
            animate={settled ? { opacity: 0 } : { opacity: [0, 1, 1, 1, 0] }}
            transition={{ duration: 4.6, delay: 1.0 }}
          >
            Marvel Trivia
          </motion.p>
        </motion.div>
      </div>

      {!settled ? (
        <motion.div
          className="absolute inset-0 bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.18, 0] }}
          transition={{ duration: 0.45, delay: 0.15 }}
        />
      ) : null}

      {settled ? (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(230,36,41,0.16), transparent 50%)",
          }}
        />
      ) : null}
    </div>
  );
}
