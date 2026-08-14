"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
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
  getGuestDisplayName,
  getOrCreateGuestToken,
  normalizeDisplayName,
  setGuestDisplayName,
} from "@/lib/guestIdentity";
import {
  decodeLocalChallenge,
  decodeLocalRun,
  encodeLocalRun,
  loadLocalChallengeQuestions,
  localRunToView,
  resultsToLocalRun,
  type LocalRunPayload,
} from "@/lib/localChallenge";
import { UNIVERSE_THEMES } from "@/types/universe";

type View = "lobby" | "playing" | "waiting" | "results" | "error";

export function LocalChallengePlay({ token }: { token: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const payload = useMemo(() => decodeLocalChallenge(token), [token]);
  const questions = useMemo(
    () => (payload ? loadLocalChallengeQuestions(payload) : []),
    [payload],
  );

  const p1 = useMemo(
    () => decodeLocalRun(searchParams.get("p1") ?? ""),
    [searchParams],
  );
  const p2 = useMemo(
    () => decodeLocalRun(searchParams.get("p2") ?? ""),
    [searchParams],
  );

  const [view, setView] = useState<View>("lobby");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [myRun, setMyRun] = useState<LocalRunPayload | null>(null);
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

  useEffect(() => {
    getOrCreateGuestToken();
    const saved = getGuestDisplayName();
    if (saved) setDisplayName(saved);
  }, []);

  useEffect(() => {
    if (!payload) {
      setError("This challenge link is invalid.");
      setView("error");
      return;
    }
    if (questions.length === 0) {
      setError("Questions for this challenge could not be loaded.");
      setView("error");
      return;
    }
    const root = document.documentElement;
    const t = UNIVERSE_THEMES[payload.universe];
    root.setAttribute("data-universe", payload.universe);
    root.style.setProperty("--universe-primary", t.primary);
    root.style.setProperty("--universe-accent", t.accent);
    root.style.setProperty("--universe-tertiary", t.tertiary);

    if (p1 && p2) setView("results");
  }, [payload, questions.length, p1, p2]);

  useEffect(() => {
    if (state.phase !== "results" || !results || !payload || submitting) return;
    if (view !== "playing") return;

    setSubmitting(true);
    const name = normalizeDisplayName(displayName);
    setGuestDisplayName(name);
    const run = resultsToLocalRun(name, results);
    setMyRun(run);

    const runToken = encodeLocalRun(run);
    const params = new URLSearchParams();
    if (!p1) {
      params.set("p1", runToken);
      router.replace(`/challenge/local/${token}?${params.toString()}`);
      setView("waiting");
    } else if (!p2) {
      params.set("p1", searchParams.get("p1") ?? "");
      params.set("p2", runToken);
      router.replace(`/challenge/local/${token}?${params.toString()}`);
      setView("results");
    } else {
      setView("results");
    }
    setSubmitting(false);
  }, [
    state.phase,
    results,
    payload,
    submitting,
    view,
    displayName,
    p1,
    p2,
    router,
    token,
    searchParams,
  ]);

  if (!payload) {
    return (
      <Shell>
        <Card className="mx-auto max-w-lg space-y-3 text-center">
          <p className="text-sm text-[#ff6b6f]">{error ?? "Invalid link."}</p>
          <Link href="/challenge/new">
            <Button variant="secondary">Create new</Button>
          </Link>
        </Card>
      </Shell>
    );
  }

  const theme = UNIVERSE_THEMES[payload.universe];
  const shareBase =
    typeof window !== "undefined"
      ? `${window.location.origin}/challenge/local/${token}`
      : `/challenge/local/${token}`;
  const shareUrl = p1
    ? `${shareBase}?p1=${encodeURIComponent(searchParams.get("p1") ?? encodeLocalRun(p1))}`
    : shareBase;

  const startPlay = () => {
    const name = normalizeDisplayName(displayName);
    setGuestDisplayName(name);
    setDisplayName(name);
    startFixedGame(payload.config, questions);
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

  const runsForResults = [
    p1 ? localRunToView(p1, "p1") : null,
    p2 ? localRunToView(p2, "p2") : myRun && p1 ? localRunToView(myRun, "p2") : null,
  ].filter(Boolean);

  return (
    <Shell>
      <AnimatePresence mode="wait">
        {view === "error" ? (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-auto max-w-lg px-4 py-16"
          >
            <Card className="space-y-3 text-center">
              <p className="text-sm text-[#ff6b6f]">{error}</p>
              <Link href="/">
                <Button variant="secondary">Home</Button>
              </Link>
            </Card>
          </motion.div>
        ) : null}

        {view === "lobby" ? (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-xl px-4 py-12"
          >
            <Card className="space-y-5">
              <div className="text-center">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.4em]"
                  style={{ color: theme.accent }}
                >
                  {theme.name} · link challenge
                </p>
                <h1 className="mt-3 text-3xl font-black uppercase text-white">
                  Same questions
                </h1>
                <p className="mt-2 text-sm text-white/55">
                  {questions.length} locked questions · works without Supabase
                </p>
                {p1 ? (
                  <p className="mt-2 text-sm text-white/70">
                    {p1.n} already scored {p1.s} pts — your turn
                  </p>
                ) : null}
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

              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                maxLength={24}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-white/30"
              />
              <Button
                glow
                className="btn-universe w-full"
                onClick={startPlay}
                disabled={questions.length === 0 || Boolean(p1 && p2)}
              >
                Play challenge
              </Button>
            </Card>
          </motion.div>
        ) : null}

        {view === "playing" && state.phase === "playing" ? (
          <motion.div
            key={currentQuestion ? `lq-${currentQuestion.id}` : "lq"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-6 md:py-10"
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

        {view === "waiting" ? (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-auto max-w-lg px-4 py-16"
          >
            <Card className="space-y-4 text-center">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.35em]"
                style={{ color: theme.accent }}
              >
                Score locked in
              </p>
              <h2 className="text-3xl font-black uppercase text-white">
                Send this link
              </h2>
              <p className="text-sm text-white/55">
                Your score is inside the link. When your friend finishes, you both
                see the head-to-head results.
              </p>
              {(myRun || p1) && (
                <p className="text-lg font-semibold text-white">
                  Your score: {(myRun ?? p1)!.s}
                </p>
              )}
              <Button variant="secondary" onClick={() => void copyLink()}>
                {copied ? "Copied" : "Copy invite link"}
              </Button>
              <Link href="/">
                <Button variant="ghost">Home</Button>
              </Link>
            </Card>
          </motion.div>
        ) : null}

        {view === "results" && runsForResults.length >= 2 ? (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ChallengeResults
              universe={payload.universe}
              runs={runsForResults as never}
              code="LOCAL"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="hud-grid" />
      <div className="hud-vignette" />
      <ParticleField />
      <SiteHeader />
      <div className="relative z-10">{children}</div>
    </main>
  );
}
