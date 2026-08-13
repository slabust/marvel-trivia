"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Clapperboard, BookOpen, Tv, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type {
  Category,
  Difficulty,
  GameConfig,
  QuestionLength,
} from "@/types/trivia";
import type { UniverseId } from "@/types/universe";
import { UNIVERSE_THEMES } from "@/types/universe";

interface SetupScreenProps {
  universe: UniverseId;
  onStart: (config: GameConfig) => void | Promise<void>;
  onBack: () => void;
  /** DEV-only: launch location guessing from movie scenes */
  onStartLocationMode?: () => void;
}

const lengths: { id: QuestionLength; label: string }[] = [
  { id: 5, label: "5" },
  { id: 10, label: "10" },
  { id: 20, label: "20" },
  { id: "endless", label: "Endless" },
];

export function SetupScreen({
  universe,
  onStart,
  onBack,
  onStartLocationMode,
}: SetupScreenProps) {
  const theme = UNIVERSE_THEMES[universe];
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([
    "movies",
    "comics",
    "tv",
  ]);
  const [questionLength, setQuestionLength] = useState<QuestionLength>(10);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [starting, setStarting] = useState(false);
  const [devLocationMode, setDevLocationMode] = useState(false);

  const difficulties: {
    id: Difficulty;
    label: string;
    subtitle: string;
    emoji: string;
  }[] = [
    {
      id: "easy",
      label: "Easy",
      subtitle: theme.difficulties.easy,
      emoji: "🟢",
    },
    {
      id: "medium",
      label: "Medium",
      subtitle: theme.difficulties.medium,
      emoji: "🟡",
    },
    {
      id: "hard",
      label: "Hard",
      subtitle: theme.difficulties.hard,
      emoji: "🔴",
    },
  ];

  const categories: {
    id: Category;
    label: string;
    icon: typeof Clapperboard;
    emoji: string;
  }[] = [
    {
      id: "movies",
      label: theme.categories.movies,
      icon: Clapperboard,
      emoji: "🎬",
    },
    { id: "comics", label: theme.categories.comics, icon: BookOpen, emoji: "📚" },
    { id: "tv", label: theme.categories.tv, icon: Tv, emoji: "📺" },
  ];

  const allSelected = selectedCategories.length === categories.length;

  const canStart = useMemo(
    () => selectedCategories.length > 0 && !starting,
    [selectedCategories.length, starting],
  );

  const toggleCategory = (id: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    setSelectedCategories(allSelected ? [] : categories.map((c) => c.id));
  };

  const handleAssemble = async () => {
    if (devLocationMode && onStartLocationMode) {
      onStartLocationMode();
      return;
    }
    if (!canStart) return;
    setStarting(true);
    await onStart({
      difficulty,
      categories: selectedCategories,
      questionLength,
      timerEnabled,
      universe,
    });
    setStarting(false);
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 py-10 md:py-16">
      <div className="mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/45 transition hover:text-white/80"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Super Trivia
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <p
          className="mb-3 text-xs font-semibold uppercase tracking-[0.45em]"
          style={{ color: `${theme.accent}cc` }}
        >
          {theme.setupEyebrow}
        </p>
        <h1 className="brand-title text-5xl font-black uppercase tracking-tight text-white md:text-7xl">
          {theme.name}
          <span
            className="block bg-clip-text text-transparent"
            style={{
              backgroundImage: `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`,
            }}
          >
            Trivia
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm text-white/60 md:text-base">
          {theme.tagline}
        </p>
      </motion.div>

      <Card
        glow={universe === "marvel" ? "crimson" : "purple"}
        className="space-y-8"
      >
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-white/80">
              Difficulty
            </h2>
            <Badge tone="slate">Single choice</Badge>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {difficulties.map((d) => {
              const active = difficulty === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    active
                      ? "shadow-[0_0_24px_var(--universe-glow)]"
                      : "border-white/10 bg-white/5 hover:border-white/25"
                  }`}
                  style={
                    active
                      ? {
                          borderColor: theme.primary,
                          background: `${theme.primary}26`,
                        }
                      : undefined
                  }
                >
                  <div className="mb-2 text-lg">{d.emoji}</div>
                  <div className="font-semibold text-white">{d.label}</div>
                  <div className="text-xs text-white/55">{d.subtitle}</div>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-white/80">
              Categories
            </h2>
            <button
              type="button"
              onClick={toggleSelectAll}
              className="text-xs font-semibold uppercase tracking-wider hover:brightness-110"
              style={{ color: theme.accent }}
            >
              {allSelected ? "Clear All" : "Select All"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = selectedCategories.includes(c.id);
              const Icon = c.icon;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCategory(c.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all ${
                    active
                      ? "text-white"
                      : "border-white/15 bg-white/5 text-white/70 hover:border-white/30"
                  }`}
                  style={
                    active
                      ? {
                          borderColor: theme.tertiary,
                          background: `${theme.tertiary}33`,
                        }
                      : undefined
                  }
                >
                  <span>{c.emoji}</span>
                  <Icon className="h-3.5 w-3.5" />
                  {c.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-white/80">
              How many questions?
            </h2>
            <div className="flex flex-wrap gap-2">
              {lengths.map((l) => {
                const active = questionLength === l.id;
                return (
                  <button
                    key={String(l.id)}
                    type="button"
                    onClick={() => setQuestionLength(l.id)}
                    className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-all ${
                      active
                        ? ""
                        : "border-white/10 bg-white/5 text-white/70 hover:border-white/25"
                    }`}
                    style={
                      active
                        ? {
                            borderColor: theme.accent,
                            background: `${theme.accent}26`,
                            color: theme.accent,
                          }
                        : undefined
                    }
                  >
                    {l.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-white/80">
              Timer
            </h2>
            <button
              type="button"
              onClick={() => setTimerEnabled((v) => !v)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 transition-all ${
                timerEnabled ? "" : "border-white/10 bg-white/5"
              }`}
              style={
                timerEnabled
                  ? {
                      borderColor: `${theme.primary}80`,
                      background: `${theme.primary}1a`,
                    }
                  : undefined
              }
            >
              <span className="text-sm text-white/80">
                15-second countdown
              </span>
              <span
                className="relative h-6 w-11 rounded-full transition-colors"
                style={{
                  background: timerEnabled ? theme.primary : "rgba(255,255,255,0.2)",
                }}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    timerEnabled ? "left-5" : "left-0.5"
                  }`}
                />
              </span>
            </button>
          </div>
        </section>

        {universe === "marvel" ? (
          <section
            className="rounded-xl border border-dashed p-4"
            style={{
              borderColor: `${theme.accent}59`,
              background: `${theme.accent}0d`,
            }}
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.3em]"
                  style={{ color: theme.accent }}
                >
                  Dev only
                </p>
                <h2 className="text-sm font-semibold text-white">
                  Location Guess Mode
                </h2>
                <p className="mt-1 text-xs text-white/50">
                  Identify MCU places from movie scenes. For testing only.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDevLocationMode((v) => !v)}
                className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
                style={{
                  background: devLocationMode
                    ? theme.accent
                    : "rgba(255,255,255,0.2)",
                }}
                aria-label="Toggle location guess mode"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    devLocationMode ? "left-5" : "left-0.5"
                  }`}
                />
              </button>
            </div>
            {devLocationMode ? (
              <p className="text-xs" style={{ color: `${theme.accent}e6` }}>
                Start will launch Location Guess instead of trivia.
              </p>
            ) : null}
          </section>
        ) : null}

        <AnimatePresence mode="wait">
          <motion.div
            key="assemble"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="pt-2"
          >
            <Button
              size="lg"
              glow
              disabled={devLocationMode ? starting : !canStart}
              onClick={handleAssemble}
              className="w-full btn-universe"
            >
              <Zap className="h-5 w-5" />
              {starting
                ? theme.startingLabel
                : devLocationMode
                  ? "Launch Locations (Dev)"
                  : theme.startLabel}
            </Button>
            {!devLocationMode && selectedCategories.length === 0 ? (
              <p className="mt-3 text-center text-xs text-[#ff6b6f]">
                Select at least one category to begin.
              </p>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </Card>
    </div>
  );
}
