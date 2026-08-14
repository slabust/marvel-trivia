import { selectQuestions, getQuestionsByIds } from "@/data/questions";
import type { GameConfig, GameResults, TriviaQuestion } from "@/types/trivia";
import type { UniverseId } from "@/types/universe";

export type LocalChallengePayload = {
  v: 1;
  universe: UniverseId;
  config: GameConfig;
  questionIds: string[];
};

export type LocalRunPayload = {
  n: string;
  s: number;
  cc: number;
  ta: number;
  st: number;
  ms: number;
};

function toBase64Url(json: string) {
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(token: string) {
  const padded = token.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeLocalChallenge(payload: LocalChallengePayload) {
  return toBase64Url(JSON.stringify(payload));
}

export function decodeLocalChallenge(token: string): LocalChallengePayload | null {
  try {
    const raw = JSON.parse(fromBase64Url(token)) as LocalChallengePayload;
    if (raw?.v !== 1 || !raw.universe || !raw.config || !Array.isArray(raw.questionIds)) {
      return null;
    }
    return raw;
  } catch {
    return null;
  }
}

export function encodeLocalRun(run: LocalRunPayload) {
  return toBase64Url(JSON.stringify(run));
}

export function decodeLocalRun(token: string): LocalRunPayload | null {
  try {
    const raw = JSON.parse(fromBase64Url(token)) as LocalRunPayload;
    if (!raw || typeof raw.n !== "string" || typeof raw.s !== "number") return null;
    return raw;
  } catch {
    return null;
  }
}

export function buildLocalChallenge(config: GameConfig): {
  token: string;
  questions: TriviaQuestion[];
} | { error: string } {
  const length =
    config.questionLength === "endless" ? 10 : config.questionLength;
  const questions = selectQuestions({
    categories: config.categories,
    difficulty: config.difficulty,
    length,
    preferUnplayed: false,
    universe: config.universe,
  });
  if (questions.length === 0) {
    return { error: "No questions available for that setup." };
  }
  const payload: LocalChallengePayload = {
    v: 1,
    universe: config.universe,
    config: {
      ...config,
      questionLength: length,
    },
    questionIds: questions.map((q) => q.id),
  };
  return { token: encodeLocalChallenge(payload), questions };
}

export function loadLocalChallengeQuestions(
  payload: LocalChallengePayload,
): TriviaQuestion[] {
  return getQuestionsByIds(payload.questionIds, payload.universe);
}

export function resultsToLocalRun(
  name: string,
  results: GameResults,
): LocalRunPayload {
  return {
    n: name,
    s: results.score,
    cc: results.correctCount,
    ta: results.totalAnswered,
    st: results.streakBest,
    ms: results.avgResponseMs,
  };
}

export function localRunToView(run: LocalRunPayload, id: string) {
  return {
    id,
    user_id: null as string | null,
    guest_token: null as string | null,
    display_name: run.n,
    score: run.s,
    correct_count: run.cc,
    total_answered: run.ta,
    streak_best: run.st,
    avg_response_ms: run.ms,
    finished_at: new Date().toISOString(),
  };
}
