"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { LocationMode } from "@/components/game/LocationMode";
import { PowerUps } from "@/components/game/PowerUps";
import { QuestionCard } from "@/components/game/QuestionCard";
import { ResultsScreen } from "@/components/game/ResultsScreen";
import { ScoreHeader } from "@/components/game/ScoreHeader";
import { SetupScreen } from "@/components/game/SetupScreen";
import { UniverseSelect } from "@/components/game/UniverseSelect";
import { ParticleField } from "@/components/ui/ParticleField";
import { useTriviaGame } from "@/hooks/useTriviaGame";
import { submitSoloScoreAction } from "@/lib/actions/challenges";
import type { UniverseId } from "@/types/universe";
import { UNIVERSE_THEMES } from "@/types/universe";

type AppSurface = "universe" | "setup" | "trivia" | "location";

export function TriviaApp() {
  const [surface, setSurface] = useState<AppSurface>("universe");
  const [universe, setUniverse] = useState<UniverseId | null>(null);
  const { user } = useAuth();
  const soloSubmitted = useRef(false);
  const {
    state,
    currentQuestion,
    results,
    progress,
    startGame,
    submitAnswer,
    useThanosSnap,
    useTimeStone,
    useJarvisHint,
    playAgain,
    retireFromEndless,
    timerSeconds,
  } = useTriviaGame();

  const theme = universe ? UNIVERSE_THEMES[universe] : null;

  useEffect(() => {
    const root = document.documentElement;
    if (!universe) {
      root.removeAttribute("data-universe");
      root.style.removeProperty("--universe-primary");
      root.style.removeProperty("--universe-accent");
      root.style.removeProperty("--universe-tertiary");
      root.style.removeProperty("--universe-glow");
      return;
    }
    const t = UNIVERSE_THEMES[universe];
    root.setAttribute("data-universe", universe);
    root.style.setProperty("--universe-primary", t.primary);
    root.style.setProperty("--universe-accent", t.accent);
    root.style.setProperty("--universe-tertiary", t.tertiary);
    root.style.setProperty(
      "--universe-glow",
      universe === "marvel"
        ? "rgba(230, 36, 41, 0.25)"
        : "rgba(4, 118, 242, 0.28)",
    );
  }, [universe]);

  useEffect(() => {
    if (state.phase !== "results" || !results || !user || !state.config) {
      if (state.phase !== "results") soloSubmitted.current = false;
      return;
    }
    if (soloSubmitted.current) return;
    soloSubmitted.current = true;
    void submitSoloScoreAction(state.config.universe, results, state.config);
  }, [state.phase, state.config, results, user]);

  const handleSelectUniverse = (id: UniverseId) => {
    setUniverse(id);
    setSurface("setup");
  };

  const handleBackToUniverses = () => {
    playAgain();
    setUniverse(null);
    setSurface("universe");
  };

  const handleStartTrivia = async (
    config: Parameters<typeof startGame>[0],
  ) => {
    setSurface("trivia");
    await startGame(config);
  };

  const handleStartLocation = () => {
    setSurface("location");
  };

  const handleExitLocation = () => {
    setSurface("setup");
  };

  const handlePlayAgain = () => {
    playAgain();
    setSurface("setup");
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="hud-grid" />
      <div className="hud-vignette" />
      {surface !== "universe" ? <ParticleField /> : null}

      <div className="relative z-20 flex items-center justify-between px-4 py-4 md:px-8">
        <Link
          href="/"
          className="text-xs font-semibold uppercase tracking-[0.3em] text-white/45 transition hover:text-white/80"
        >
          ← Super Trivia
        </Link>
      </div>

      <AnimatePresence mode="wait">
        {surface === "universe" ? (
          <motion.div
            key="universe"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4 }}
            className="relative z-10"
          >
            <UniverseSelect onSelect={handleSelectUniverse} />
          </motion.div>
        ) : null}

        {surface === "setup" && universe ? (
          <motion.div
            key={`setup-${universe}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10"
          >
            <SetupScreen
              universe={universe}
              onStart={handleStartTrivia}
              onBack={handleBackToUniverses}
              onStartLocationMode={
                universe === "marvel" ? handleStartLocation : undefined
              }
            />
          </motion.div>
        ) : null}

        {surface === "location" ? (
          <motion.div
            key="location"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="relative z-10"
          >
            <LocationMode onExit={handleExitLocation} />
          </motion.div>
        ) : null}

        {surface === "trivia" && state.phase === "playing" ? (
          <motion.div
            key={currentQuestion ? `play-${currentQuestion.id}` : "play-loading"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="relative z-10 py-6 md:py-10"
          >
            <ScoreHeader
              score={state.score}
              streak={state.streak}
              multiplier={state.multiplier}
              progressLabel={progress.label}
              timeLeft={state.timeLeft}
              timerEnabled={Boolean(state.config?.timerEnabled)}
              timerSeconds={timerSeconds}
              pointsPopup={state.pointsPopup}
              showRetire={state.config?.questionLength === "endless"}
              onRetire={retireFromEndless}
            />
            {currentQuestion ? (
              <>
                <QuestionCard
                  question={currentQuestion}
                  removedOptions={state.removedOptions}
                  hintVisible={state.hintVisible}
                  isAnswering={state.isAnswering}
                  lastFeedback={state.lastFeedback}
                  timeLeft={state.timeLeft}
                  timerEnabled={Boolean(state.config?.timerEnabled)}
                  timerSeconds={timerSeconds}
                  onAnswer={(index) => submitAnswer(index)}
                />
                <PowerUps
                  powerUps={state.powerUps}
                  timerEnabled={Boolean(state.config?.timerEnabled)}
                  disabled={state.isAnswering}
                  labels={theme?.powerUps}
                  onThanosSnap={useThanosSnap}
                  onTimeStone={useTimeStone}
                  onJarvisHint={useJarvisHint}
                />
              </>
            ) : (
              <div className="mx-auto max-w-3xl px-4">
                <div className="glass-panel rounded-2xl border border-white/10 px-6 py-16 text-center">
                  <p
                    className="text-xs uppercase tracking-[0.35em]"
                    style={{ color: `${theme?.accent ?? "#FFD700"}cc` }}
                  >
                    {theme?.assistantName ?? "System"}
                  </p>
                  <p className="mt-3 text-lg font-semibold text-white">
                    Loading mission intel...
                  </p>
                  <p className="mt-2 text-sm text-white/50">
                    Pulling questions for {theme?.name ?? "your"} universe.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        ) : null}

        {surface === "trivia" && state.phase === "results" && results ? (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10"
          >
            <ResultsScreen
              results={results}
              universe={universe ?? "marvel"}
              onPlayAgain={handlePlayAgain}
              onChangeUniverse={handleBackToUniverses}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
