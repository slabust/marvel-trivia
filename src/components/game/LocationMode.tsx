"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Compass, Eye, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { LocationExplorer } from "@/components/game/LocationExplorer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildGuessOptions, pickLocationRounds } from "@/data/locations";
import type { LocationRoundResult, MarvelLocation } from "@/types/location";

interface LocationModeProps {
  onExit: () => void;
}

export function LocationMode({ onExit }: LocationModeProps) {
  const rounds = useMemo(() => pickLocationRounds(8), []);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [guessed, setGuessed] = useState<string | null>(null);
  const [startedAt] = useState(() => Date.now());
  const [roundStartedAt, setRoundStartedAt] = useState(() => Date.now());
  const [results, setResults] = useState<LocationRoundResult[]>([]);
  const [done, setDone] = useState(false);

  const location: MarvelLocation | undefined = rounds[index];
  const options = useMemo(
    () => (location ? buildGuessOptions(location) : []),
    [location],
  );

  const submitGuess = (name: string) => {
    if (!location || guessed) return;
    const correct = name === location.name;
    setGuessed(name);
    if (correct) setScore((s) => s + (hintVisible ? 80 : 100));
    setResults((prev) => [
      ...prev,
      {
        locationId: location.id,
        correct,
        guessedName: name,
        correctName: location.name,
        responseMs: Date.now() - roundStartedAt,
      },
    ]);
  };

  const next = () => {
    if (index + 1 >= rounds.length) {
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setGuessed(null);
    setHintVisible(false);
    setRoundStartedAt(Date.now());
  };

  if (done) {
    const correctCount = results.filter((r) => r.correct).length;
    return (
      <div className="relative z-10 mx-auto w-full max-w-3xl px-4 py-10">
        <Card glow="gold" className="space-y-5 text-center">
          <Badge tone="crimson">DEV · Location Guess</Badge>
          <h2 className="text-3xl font-black uppercase text-white">
            Round Complete
          </h2>
          <p className="text-white/60">
            Score <span className="font-bold text-[#FFD700]">{score}</span> ·{" "}
            {correctCount}/{results.length} pinned correctly ·{" "}
            {((Date.now() - startedAt) / 1000).toFixed(0)}s total
          </p>
          <div className="space-y-2 text-left">
            {results.map((r) => (
              <div
                key={r.locationId}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"
              >
                <span className={r.correct ? "text-emerald-300" : "text-[#ff6b6f]"}>
                  {r.correct ? "Hit" : "Miss"}
                </span>
                <span className="text-white/70">
                  {" "}
                  — guessed {r.guessedName}
                  {!r.correct ? ` (was ${r.correctName})` : ""}
                </span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" glow className="flex-1" onClick={onExit}>
              <RotateCcw className="h-4 w-4" />
              Back to Setup
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!location) return null;

  const revealed = Boolean(guessed);

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-6 md:py-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge tone="crimson">DEV</Badge>
          <Badge tone="gold">
            <Compass className="h-3 w-3" />
            Location Guess
          </Badge>
          <Badge tone="slate">
            {index + 1} / {rounds.length}
          </Badge>
        </div>
        <div className="text-sm text-white/70">
          Score <span className="font-bold text-[#FFD700]">{score}</span>
        </div>
      </div>

      <LocationExplorer location={location} revealed={revealed} />

      <Card glow="purple" className="mt-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white md:text-2xl">
              Where in the Multiverse is this?
            </h2>
            <p className="mt-1 text-sm text-white/55">
              Study the movie scene, then lock in the location.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={hintVisible || revealed}
            onClick={() => setHintVisible(true)}
          >
            <Eye className="h-3.5 w-3.5" />
            Field clue
          </Button>
        </div>

        <AnimatePresence>
          {hintVisible ? (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="rounded-xl border border-[#8A2BE2]/40 bg-[#8A2BE2]/10 px-4 py-3 text-sm text-[#d6a8ff]"
            >
              {location.clue}
            </motion.p>
          ) : null}
        </AnimatePresence>

        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((opt) => {
            let cls =
              "border-white/10 bg-white/5 hover:border-[#E62429]/50 hover:bg-[#E62429]/10";
            if (revealed) {
              if (opt === location.name) {
                cls = "border-emerald-400/60 bg-emerald-400/15 text-emerald-100";
              } else if (opt === guessed) {
                cls = "border-[#E62429]/50 bg-[#E62429]/15 opacity-70";
              } else {
                cls = "border-white/5 bg-white/[0.03] opacity-40";
              }
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={revealed}
                onClick={() => submitGuess(opt)}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-medium text-white transition ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {revealed ? (
          <div className="flex flex-col items-center gap-3 pt-1 sm:flex-row sm:justify-between">
            <p className="text-sm text-white/70">
              {guessed === location.name ? (
                <span className="text-emerald-300">Coordinates confirmed.</span>
              ) : (
                <span className="text-[#ff6b6f]">
                  Wrong sector — this was {location.name}.
                </span>
              )}
              <span className="mt-1 block text-xs text-white/45">
                {location.subtitle}
              </span>
            </p>
            <Button onClick={next}>
              {index + 1 >= rounds.length ? "Debrief" : "Next sector"}
            </Button>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onExit}
          className="text-xs uppercase tracking-wider text-white/40 hover:text-white/70"
        >
          Abort · return to setup
        </button>
      </Card>
    </div>
  );
}
