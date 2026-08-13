"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { ChallengeResults } from "@/components/challenge/ChallengeResults";
import { PowerUps } from "@/components/game/PowerUps";
import { QuestionCard } from "@/components/game/QuestionCard";
import { ScoreHeader } from "@/components/game/ScoreHeader";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ParticleField } from "@/components/ui/ParticleField";
import { useTriviaGame } from "@/hooks/useTriviaGame";
import {
  getChallengeAction,
  submitChallengeRunAction,
  type ChallengeRunView,
} from "@/lib/actions/challenges";
import type { GameConfig, TriviaQuestion } from "@/types/trivia";
import type { UniverseId } from "@/types/universe";
import { UNIVERSE_THEMES } from "@/types/universe";

type ChallengePayload = {
  id: string;
  code: string;
  host_id: string;
  host_name: string;
  universe: UniverseId;
  status: string;
  expires_at: string;
  config: GameConfig;
  question_ids: string[];
  questions: TriviaQuestion[];
  runs: ChallengeRunView[];
};

type View = "lobby" | "playing" | "waiting" | "results" | "error";

export function ChallengePlay({ code }: { code: string }) {
  const { configured, loading, user } = useAuth();
  const [challenge, setChallenge] = useState<ChallengePayload | null>(null);
  const [view, setView] = useState<View>("lobby");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    state,
    currentQuestion,
    results,
    progress,
    startFixedGame,
    submitAnswer,
    useThanosSnap,
    useTimeStone,
    useJarvisHint,
    timerSeconds,
  } = useTriviaGame();

  const refresh = useCallback(async () => {
    const res = await getChallengeAction(code);
    if ("error" in res && res.error) {
      setError(res.error);
      setView("error");
      return null;
    }
    if (!("challenge" in res) || !res.challenge) return null;
    setChallenge(res.challenge);
    setError(null);
    return res.challenge;
  }, [code]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!challenge) return;
    const root = document.documentElement;
    const t = UNIVERSE_THEMES[challenge.universe];
    root.setAttribute("data-universe", challenge.universe);
    root.style.setProperty("--universe-primary", t.primary);
    root.style.setProperty("--universe-accent", t.accent);
    root.style.setProperty("--universe-tertiary", t.tertiary);
  }, [challenge]);

  useEffect(() => {
    if (!challenge || view === "playing") return;
    if (challenge.runs.length >= 2 || challenge.status === "completed") {
      setView("results");
      return;
    }
    if (user && challenge.runs.some((r) => r.user_id === user.id)) {
      setView("waiting");
    }
  }, [challenge, user, view]);

  useEffect(() => {
    if (view !== "waiting") return;
    const id = window.setInterval(() => {
      void refresh();
    }, 4000);
    return () => window.clearInterval(id);
  }, [view, refresh]);

  useEffect(() => {
    if (state.phase !== "results" || !results || !challenge || submitting) return;
    if (view !== "playing") return;

    setSubmitting(true);
    void (async () => {
      const res = await submitChallengeRunAction(code, results);
      if ("error" in res && res.error) {
        setError(res.error);
        setView("error");
        setSubmitting(false);
        return;
      }
      const updated = await refresh();
      if (updated && (updated.runs.length >= 2 || updated.status === "completed")) {
        setView("results");
      } else {
        setView("waiting");
      }
      setSubmitting(false);
    })();
  }, [state.phase, results, challenge, code, refresh, submitting, view]);

  const theme = challenge
    ? UNIVERSE_THEMES[challenge.universe]
    : UNIVERSE_THEMES.marvel;

  const myRun =
    user && challenge
      ? challenge.runs.find((r) => r.user_id === user.id)
      : undefined;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/challenge/${code}`
      : `/challenge/${code}`;

  const startPlay = () => {
    if (!challenge || challenge.questions.length === 0) {
      setError("Questions for this challenge could not be loaded.");
      setView("error");
      return;
    }
    startFixedGame(challenge.config, challenge.questions);
    setView("playing");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="hud-grid" />
      <div className="hud-vignette" />
      <ParticleField />
      <SiteHeader />

      <AnimatePresence mode="wait">
        {view === "error" ? (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 mx-auto max-w-lg px-4 py-16"
          >
            <Card className="space-y-3 text-center">
              <p className="text-sm text-[#ff6b6f]">{error ?? "Something went wrong."}</p>
              <Link href="/">
                <Button variant="secondary">Home</Button>
              </Link>
            </Card>
          </motion.div>
        ) : null}

        {!challenge && view !== "error" ? (
          <motion.p
            key="loading"
            className="relative z-10 py-24 text-center text-sm text-white/50"
          >
            Loading challenge…
          </motion.p>
        ) : null}

        {challenge && view === "lobby" ? (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 mx-auto max-w-xl px-4 py-12"
          >
            <Card className="space-y-5">
              <div className="text-center">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.4em]"
                  style={{ color: theme.accent }}
                >
                  {theme.name} challenge
                </p>
                <h1 className="mt-3 text-3xl font-black uppercase text-white">
                  {challenge.code}
                </h1>
                <p className="mt-2 text-sm text-white/55">
                  Hosted by {challenge.host_name} · {challenge.question_ids.length}{" "}
                  locked questions
                </p>
              </div>

              <div className="flex gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70"
                />
                <Button variant="secondary" onClick={() => void copyLink()}>
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>

              {!configured ? (
                <p className="text-sm text-white/60">
                  Configure Supabase to play challenges.
                </p>
              ) : loading ? (
                <p className="text-sm text-white/50">Checking account…</p>
              ) : !user ? (
                <div className="space-y-3 text-center">
                  <p className="text-sm text-white/60">
                    Sign in to play this locked question set and submit your run.
                  </p>
                  <Link href={`/auth?next=/challenge/${code}`}>
                    <Button glow className="btn-universe w-full">
                      Sign in to play
                    </Button>
                  </Link>
                </div>
              ) : myRun ? (
                <p className="text-center text-sm text-white/60">
                  You already finished. Waiting for your opponent…
                </p>
              ) : challenge.status === "expired" ? (
                <p className="text-center text-sm text-[#ff6b6f]">
                  This challenge has expired.
                </p>
              ) : (
                <Button
                  glow
                  className="btn-universe w-full"
                  onClick={startPlay}
                  disabled={challenge.questions.length === 0}
                >
                  Play challenge
                </Button>
              )}

              {challenge.runs.length > 0 ? (
                <div className="border-t border-white/10 pt-4">
                  <p className="mb-2 text-xs uppercase tracking-[0.25em] text-white/40">
                    Finished
                  </p>
                  <ul className="space-y-1 text-sm text-white/70">
                    {challenge.runs.map((r) => (
                      <li key={r.id} className="flex justify-between">
                        <span>{r.display_name}</span>
                        <span>{r.score} pts</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Card>
          </motion.div>
        ) : null}

        {view === "playing" && state.phase === "playing" ? (
          <motion.div
            key={currentQuestion ? `cq-${currentQuestion.id}` : "cq-load"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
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
              showRetire={false}
              onRetire={() => undefined}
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
                  labels={theme.powerUps}
                  onThanosSnap={useThanosSnap}
                  onTimeStone={useTimeStone}
                  onJarvisHint={useJarvisHint}
                />
              </>
            ) : null}
          </motion.div>
        ) : null}

        {view === "waiting" && challenge ? (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 mx-auto max-w-lg px-4 py-16"
          >
            <Card className="space-y-4 text-center">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.35em]"
                style={{ color: theme.accent }}
              >
                Run submitted
              </p>
              <h2 className="text-3xl font-black uppercase text-white">
                Waiting for opponent
              </h2>
              <p className="text-sm text-white/55">
                Share the link so a friend plays the same locked set. Results unlock
                when both runs are in.
              </p>
              {myRun ? (
                <p className="text-lg font-semibold text-white">
                  Your score: {myRun.score}
                </p>
              ) : null}
              <Button variant="secondary" onClick={() => void copyLink()}>
                {copied ? "Copied" : "Copy challenge link"}
              </Button>
              <Button variant="ghost" onClick={() => void refresh()}>
                Refresh
              </Button>
            </Card>
          </motion.div>
        ) : null}

        {view === "results" && challenge && challenge.runs.length >= 2 ? (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ChallengeResults
              universe={challenge.universe}
              runs={challenge.runs}
              code={challenge.code}
            />
          </motion.div>
        ) : null}

        {view === "results" && challenge && challenge.runs.length < 2 ? (
          <motion.div
            key="results-wait"
            className="relative z-10 py-16 text-center text-sm text-white/50"
          >
            Waiting for both players…
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
