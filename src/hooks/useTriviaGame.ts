"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  markQuestionsPlayed,
  normalizeApiQuestion,
  selectQuestions,
} from "@/data/questions";
import {
  averageResponseMs,
  buildCategoryStats,
  getMultiplier,
  getRank,
  pointsForAnswer,
} from "@/lib/scoring";
import type {
  Category,
  GameConfig,
  GamePhase,
  GameResults,
  GameState,
  PowerUpState,
  QuestionLength,
  TriviaQuestion,
} from "@/types/trivia";

const TIMER_SECONDS = 15;

const initialPowerUps: PowerUpState = {
  thanosSnap: true,
  timeStone: true,
  jarvisHint: true,
};

const initialState: GameState = {
  phase: "setup",
  config: null,
  questions: [],
  currentIndex: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  multiplier: 1,
  timeLeft: TIMER_SECONDS,
  powerUps: initialPowerUps,
  removedOptions: [],
  hintVisible: false,
  answers: [],
  questionStartedAt: 0,
  isAnswering: false,
  lastFeedback: null,
  pointsPopup: null,
};

async function fetchApiFallback(
  config: GameConfig,
  amount: number,
): Promise<TriviaQuestion[]> {
  const category: Category = config.categories[0] ?? "movies";
  try {
    const res = await fetch(
      `/api/trivia?amount=${amount}&difficulty=${config.difficulty}&category=${category}`,
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results: Array<{
        question: string;
        correct_answer: string;
        incorrect_answers: string[];
        difficulty?: string;
        category?: string;
      }>;
    };
    return (data.results ?? []).map((raw, i) =>
      normalizeApiQuestion(raw, i, category, config.difficulty),
    );
  } catch {
    return [];
  }
}

export function useTriviaGame() {
  const [state, setState] = useState<GameState>(initialState);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const answeringLock = useRef(false);

  const currentQuestion = useMemo(
    () => state.questions[state.currentIndex] ?? null,
    [state.questions, state.currentIndex],
  );

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finalizeResults = useCallback((s: GameState): GameResults => {
    const correctCount = s.answers.filter((a) => a.correct).length;
    return {
      score: s.score,
      totalAnswered: s.answers.length,
      correctCount,
      streakBest: s.bestStreak,
      avgResponseMs: averageResponseMs(s.answers),
      rank: getRank(
        correctCount,
        s.answers.length,
        s.config?.universe ?? "marvel",
      ),
      categoryStats: buildCategoryStats(s.answers),
      answers: s.answers,
    };
  }, []);

  const endGame = useCallback(() => {
    clearTimer();
    setState((prev) => {
      markQuestionsPlayed(
        prev.questions.map((q) => q.id),
        prev.config?.universe ?? "marvel",
      );
      return { ...prev, phase: "results" as GamePhase, isAnswering: false };
    });
  }, [clearTimer]);

  const submitAnswer = useCallback(
    (selectedIndex: number | null, timedOut = false) => {
      if (answeringLock.current) return;
      answeringLock.current = true;
      clearTimer();

      setState((prev) => {
        const question = prev.questions[prev.currentIndex];
        if (!question || prev.isAnswering) return prev;

        const correct =
          selectedIndex !== null && selectedIndex === question.correctIndex;
        const responseMs = Date.now() - prev.questionStartedAt;
        const nextStreak = correct ? prev.streak + 1 : 0;
        const multiplier = getMultiplier(correct ? nextStreak : 0);
        const earned = pointsForAnswer({
          correct,
          difficulty: question.difficulty,
          multiplier: getMultiplier(prev.streak + (correct ? 1 : 0)),
          timeLeft: prev.timeLeft,
          timerEnabled: prev.config?.timerEnabled ?? false,
        });

        const answers = [
          ...prev.answers,
          {
            questionId: question.id,
            prompt: question.prompt,
            category: question.category,
            correct,
            selectedIndex,
            correctIndex: question.correctIndex,
            options: question.options,
            responseMs,
            timedOut,
          },
        ];

        return {
          ...prev,
          score: prev.score + earned,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          multiplier,
          answers,
          isAnswering: true,
          lastFeedback: timedOut ? "timeout" : correct ? "correct" : "wrong",
          pointsPopup: correct ? earned : null,
          hintVisible: false,
        };
      });

      window.setTimeout(() => {
        setState((prev) => {
          const isEndless = prev.config?.questionLength === "endless";
          const hasMore = prev.currentIndex + 1 < prev.questions.length;

          if (!hasMore && !isEndless) {
            markQuestionsPlayed(
              prev.questions.map((q) => q.id),
              prev.config?.universe ?? "marvel",
            );
            answeringLock.current = false;
            return {
              ...prev,
              phase: "results",
              isAnswering: false,
              lastFeedback: null,
              pointsPopup: null,
            };
          }

          answeringLock.current = false;
          const nextIndex = prev.currentIndex + 1;

          // Endless may briefly advance past the buffer while API/local top-up loads
          return {
            ...prev,
            currentIndex: nextIndex,
            timeLeft: TIMER_SECONDS,
            removedOptions: [],
            hintVisible: false,
            isAnswering: false,
            lastFeedback: null,
            pointsPopup: null,
            questionStartedAt: Date.now(),
            multiplier: getMultiplier(
              prev.answers[prev.answers.length - 1]?.correct
                ? prev.streak
                : 0,
            ),
          };
        });
      }, 1200);
    },
    [clearTimer],
  );

  const startTimer = useCallback(() => {
    clearTimer();
    timerRef.current = setInterval(() => {
      setState((prev) => {
        if (
          prev.phase !== "playing" ||
          !prev.config?.timerEnabled ||
          prev.isAnswering
        ) {
          return prev;
        }
        if (prev.timeLeft <= 1) {
          return { ...prev, timeLeft: 0 };
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
  }, [clearTimer]);

  // Timeout handler
  useEffect(() => {
    if (
      state.phase === "playing" &&
      state.config?.timerEnabled &&
      state.timeLeft === 0 &&
      !state.isAnswering
    ) {
      submitAnswer(null, true);
    }
  }, [
    state.phase,
    state.config?.timerEnabled,
    state.timeLeft,
    state.isAnswering,
    submitAnswer,
  ]);

  // Start / restart timer on each question
  useEffect(() => {
    if (state.phase !== "playing" || !state.config?.timerEnabled) {
      clearTimer();
      return;
    }
    if (state.isAnswering) return;
    startTimer();
    return clearTimer;
  }, [
    state.phase,
    state.currentIndex,
    state.config?.timerEnabled,
    state.isAnswering,
    startTimer,
    clearTimer,
  ]);

  // Endless mode: top up questions when running low
  useEffect(() => {
    if (state.phase !== "playing" || state.config?.questionLength !== "endless") {
      return;
    }
    const remaining = state.questions.length - state.currentIndex;
    if (remaining > 3 || !state.config) return;
    // Also refill when waiting past the buffer (remaining <= 0)

    let cancelled = false;
    (async () => {
      const moreLocal = selectQuestions({
        categories: state.config!.categories,
        difficulty: state.config!.difficulty,
        length: "endless",
        preferUnplayed: true,
        universe: state.config!.universe ?? "marvel",
      });
      let nextBatch = moreLocal.filter(
        (q) => !state.questions.some((existing) => existing.id === q.id),
      );
      if (nextBatch.length < 5) {
        const apiQs = await fetchApiFallback(state.config!, 8);
        nextBatch = [...nextBatch, ...apiQs];
      }
      if (!cancelled && nextBatch.length > 0) {
        setState((prev) => ({
          ...prev,
          questions: [...prev.questions, ...nextBatch],
        }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    state.phase,
    state.config,
    state.questions,
    state.currentIndex,
  ]);

  const startGame = useCallback(async (config: GameConfig) => {
    answeringLock.current = false;
    let questions = selectQuestions({
      categories: config.categories,
      difficulty: config.difficulty,
      length: config.questionLength,
      preferUnplayed: true,
      universe: config.universe,
    });

    // Marvel can top up from OpenTDB; DC stays on the local bank for now.
    if (
      config.universe === "marvel" &&
      (questions.length < 3 || config.questionLength === "endless")
    ) {
      const apiQs = await fetchApiFallback(
        config,
        config.questionLength === "endless" ? 8 : 10,
      );
      const seen = new Set(questions.map((q) => q.id));
      for (const q of apiQs) {
        if (!seen.has(q.id)) {
          questions.push(q);
          seen.add(q.id);
        }
      }
    }

    if (config.questionLength !== "endless") {
      questions = questions.slice(0, config.questionLength);
    }

    if (questions.length === 0) {
      questions = selectQuestions({
        categories: config.categories,
        difficulty: config.difficulty,
        length:
          config.questionLength === "endless"
            ? "endless"
            : config.questionLength,
        preferUnplayed: false,
        universe: config.universe,
      });
    }

    setState({
      ...initialState,
      phase: "playing",
      config,
      questions,
      questionStartedAt: Date.now(),
      timeLeft: TIMER_SECONDS,
      powerUps: { ...initialPowerUps },
    });
  }, []);

  const startFixedGame = useCallback(
    (config: GameConfig, questions: TriviaQuestion[]) => {
      answeringLock.current = false;
      const length: QuestionLength =
        config.questionLength === "endless"
          ? 10
          : config.questionLength;
      setState({
        ...initialState,
        phase: "playing",
        config: {
          ...config,
          questionLength: length,
        },
        questions: questions.slice(0, length),
        questionStartedAt: Date.now(),
        timeLeft: TIMER_SECONDS,
        powerUps: { ...initialPowerUps },
      });
    },
    [],
  );

  const useThanosSnap = useCallback(() => {
    setState((prev) => {
      const q = prev.questions[prev.currentIndex];
      if (!q || !prev.powerUps.thanosSnap || prev.isAnswering) return prev;
      const wrong = q.options
        .map((_, i) => i)
        .filter((i) => i !== q.correctIndex);
      const remove = wrong.sort(() => Math.random() - 0.5).slice(0, 2);
      return {
        ...prev,
        powerUps: { ...prev.powerUps, thanosSnap: false },
        removedOptions: remove,
      };
    });
  }, []);

  const useTimeStone = useCallback(() => {
    setState((prev) => {
      if (!prev.powerUps.timeStone || !prev.config?.timerEnabled || prev.isAnswering) {
        return prev;
      }
      return {
        ...prev,
        timeLeft: TIMER_SECONDS,
        powerUps: { ...prev.powerUps, timeStone: false },
      };
    });
  }, []);

  const useJarvisHint = useCallback(() => {
    setState((prev) => {
      if (!prev.powerUps.jarvisHint || prev.isAnswering) return prev;
      return {
        ...prev,
        hintVisible: true,
        powerUps: { ...prev.powerUps, jarvisHint: false },
      };
    });
  }, []);

  const playAgain = useCallback(() => {
    clearTimer();
    answeringLock.current = false;
    setState(initialState);
  }, [clearTimer]);

  const results = useMemo(() => {
    if (state.phase !== "results") return null;
    return finalizeResults(state);
  }, [state, finalizeResults]);

  const progress = useMemo(() => {
    if (!state.config) return { current: 0, total: 0, label: "" };
    if (state.config.questionLength === "endless") {
      return {
        current: state.currentIndex + 1,
        total: Infinity,
        label: `Q${state.currentIndex + 1} · Endless`,
      };
    }
    return {
      current: state.currentIndex + 1,
      total: state.config.questionLength,
      label: `${state.currentIndex + 1} / ${state.config.questionLength}`,
    };
  }, [state.config, state.currentIndex]);

  // Endless voluntary end
  const retireFromEndless = useCallback(() => {
    endGame();
  }, [endGame]);

  return {
    state,
    currentQuestion,
    results,
    progress,
    startGame,
    startFixedGame,
    submitAnswer,
    useThanosSnap,
    useTimeStone,
    useJarvisHint,
    playAgain,
    retireFromEndless,
    timerSeconds: TIMER_SECONDS,
  };
}
