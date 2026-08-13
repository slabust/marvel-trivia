"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ImageBlurQuestion } from "@/components/game/ImageBlurQuestion";
import type { TriviaQuestion } from "@/types/trivia";

interface QuestionCardProps {
  question: TriviaQuestion;
  removedOptions: number[];
  hintVisible: boolean;
  isAnswering: boolean;
  lastFeedback: "correct" | "wrong" | "timeout" | null;
  timeLeft: number;
  timerEnabled: boolean;
  timerSeconds: number;
  onAnswer: (index: number) => void;
}

const typeLabels: Record<TriviaQuestion["type"], string> = {
  multiple_choice: "Standard Intel",
  deblur: "De-Blur Protocol",
  who_said_it: "Who Said It?",
  emblem: "Emblem / Cover Match",
};

export function QuestionCard({
  question,
  removedOptions,
  hintVisible,
  isAnswering,
  lastFeedback,
  timeLeft,
  timerEnabled,
  timerSeconds,
  onAnswer,
}: QuestionCardProps) {
  const showImage =
    (question.type === "deblur" || question.type === "emblem") &&
    Boolean(question.imageUrl);

  // Soft start so color/silhouette remain guessable; clears as time runs out
  const blurRatio = timerEnabled
    ? Math.max(0, Math.min(0.9, (timeLeft / timerSeconds) * 0.9))
    : hintVisible
      ? 0.2
      : 0.55;

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4">
      <Card glow="gold">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge tone="crimson">{typeLabels[question.type]}</Badge>
          <Badge tone="slate">{question.category}</Badge>
          <Badge tone="purple">{question.difficulty}</Badge>
        </div>

        {showImage && question.imageUrl ? (
          <ImageBlurQuestion
            imageUrl={question.imageUrl}
            alt={question.prompt}
            blurAmount={blurRatio}
            hintActive={hintVisible}
            mode={question.type === "emblem" ? "emblem" : "deblur"}
          />
        ) : null}

        {question.type === "who_said_it" && question.quote ? (
          <blockquote className="mb-4 rounded-xl border border-[#FFD700]/25 bg-[#FFD700]/5 px-4 py-3 text-lg italic text-[#FFD700]">
            “{question.quote}”
          </blockquote>
        ) : null}

        <h2 className="mb-5 text-xl font-semibold leading-snug text-white md:text-2xl">
          {question.prompt}
        </h2>

        <AnimatePresence>
          {hintVisible ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 overflow-hidden rounded-xl border border-[#8A2BE2]/40 bg-[#8A2BE2]/10 px-4 py-3 text-sm text-[#d6a8ff]"
            >
              <span className="font-semibold text-white">J.A.R.V.I.S.: </span>
              {question.hint}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="grid gap-3">
          {question.options.map((option, index) => {
            const removed = removedOptions.includes(index);
            const isCorrect = index === question.correctIndex;
            let stateClass =
              "border-white/10 bg-white/5 hover:border-[#E62429]/50 hover:bg-[#E62429]/10";

            if (isAnswering) {
              if (isCorrect) {
                stateClass =
                  "border-emerald-400/60 bg-emerald-400/15 text-emerald-100";
              } else if (lastFeedback !== "timeout") {
                stateClass = "border-white/5 bg-white/[0.03] opacity-50";
              }
            }

            if (removed && !isAnswering) {
              stateClass =
                "border-white/5 bg-white/[0.02] opacity-30 line-through";
            }

            return (
              <motion.button
                key={`${question.id}-${index}`}
                type="button"
                disabled={removed || isAnswering}
                onClick={() => onAnswer(index)}
                whileHover={removed || isAnswering ? undefined : { x: 4 }}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-medium text-white transition md:text-base ${stateClass}`}
              >
                <span className="mr-3 inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/15 text-xs text-white/50">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {isAnswering && lastFeedback ? (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 text-center text-sm font-semibold ${
                lastFeedback === "correct"
                  ? "text-emerald-300"
                  : "text-[#ff6b6f]"
              }`}
            >
              {lastFeedback === "correct"
                ? "Direct hit. Multiplier engaged."
                : lastFeedback === "timeout"
                  ? "Temporal window closed."
                  : "Missed. Recalibrating..."}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </Card>
    </div>
  );
}
