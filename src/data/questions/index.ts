import type {
  Category,
  Difficulty,
  QuestionLength,
  TriviaQuestion,
} from "@/types/trivia";
import type { UniverseId } from "@/types/universe";
import { comicQuestions } from "./comicQuestions";
import { dcQuestions } from "./dcQuestions";
import { imageQuestions } from "./imageQuestions";
import { mcuQuestions } from "./mcuQuestions";
import { tvQuestions } from "./tvQuestions";

export const MARVEL_LOCAL_QUESTIONS: TriviaQuestion[] = [
  ...mcuQuestions,
  ...comicQuestions,
  ...tvQuestions,
  ...imageQuestions,
];

export const DC_LOCAL_QUESTIONS: TriviaQuestion[] = [...dcQuestions];

/** @deprecated Prefer universe-scoped pools */
export const ALL_LOCAL_QUESTIONS = MARVEL_LOCAL_QUESTIONS;

function playedKey(universe: UniverseId = "marvel") {
  return `super-trivia-played-ids-${universe}`;
}

export function getPlayedIds(universe: UniverseId = "marvel"): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(playedKey(universe));
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as string[];
    return new Set(parsed);
  } catch {
    return new Set();
  }
}

export function persistPlayedIds(
  ids: Set<string>,
  universe: UniverseId = "marvel",
) {
  if (typeof window === "undefined") return;
  localStorage.setItem(playedKey(universe), JSON.stringify([...ids]));
}

export function markQuestionsPlayed(
  questionIds: string[],
  universe: UniverseId = "marvel",
) {
  const played = getPlayedIds(universe);
  questionIds.forEach((id) => played.add(id));
  persistPlayedIds(played, universe);
}

export function clearPlayedIds(universe: UniverseId = "marvel") {
  if (typeof window === "undefined") return;
  localStorage.removeItem(playedKey(universe));
}

export function getUniverseQuestions(universe: UniverseId): TriviaQuestion[] {
  return universe === "dc" ? DC_LOCAL_QUESTIONS : MARVEL_LOCAL_QUESTIONS;
}

export function getQuestionsByIds(
  ids: string[],
  universe: UniverseId = "marvel",
): TriviaQuestion[] {
  const pool = getUniverseQuestions(universe);
  const map = new Map(pool.map((q) => [q.id, q]));
  return ids
    .map((id) => map.get(id))
    .filter((q): q is TriviaQuestion => Boolean(q));
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function filterLocalQuestions(
  categories: Category[],
  difficulty: Difficulty,
  universe: UniverseId = "marvel",
): TriviaQuestion[] {
  return getUniverseQuestions(universe).filter(
    (q) => categories.includes(q.category) && q.difficulty === difficulty,
  );
}

/**
 * Multi-tier selection:
 * 1) Prefer unplayed local questions matching filters
 * 2) If exhausted, recycle local pool
 * 3) Caller can append API fallback questions for Endless mode
 */
export function selectQuestions(params: {
  categories: Category[];
  difficulty: Difficulty;
  length: QuestionLength;
  preferUnplayed?: boolean;
  universe?: UniverseId;
}): TriviaQuestion[] {
  const {
    categories,
    difficulty,
    length,
    preferUnplayed = true,
    universe = "marvel",
  } = params;
  const pool = filterLocalQuestions(categories, difficulty, universe);
  if (pool.length === 0) return [];

  const played = preferUnplayed ? getPlayedIds(universe) : new Set<string>();
  const fresh = shuffle(pool.filter((q) => !played.has(q.id)));
  const recycled = shuffle(pool.filter((q) => played.has(q.id)));
  const ordered = [...fresh, ...recycled];

  if (length === "endless") {
    // Seed endless with a rotating local batch; API fills gaps later.
    return ordered.slice(0, Math.min(10, ordered.length));
  }

  const count = Math.min(length, ordered.length);
  return ordered.slice(0, count);
}

export function normalizeApiQuestion(
  raw: {
    question: string;
    correct_answer: string;
    incorrect_answers: string[];
    difficulty?: string;
    category?: string;
  },
  index: number,
  fallbackCategory: Category,
  fallbackDifficulty: Difficulty,
): TriviaQuestion {
  const options = shuffle([raw.correct_answer, ...raw.incorrect_answers]);
  const correctIndex = options.indexOf(raw.correct_answer);
  const difficulty =
    raw.difficulty === "easy" ||
    raw.difficulty === "medium" ||
    raw.difficulty === "hard"
      ? raw.difficulty
      : fallbackDifficulty;

  return {
    id: `api-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`,
    category: fallbackCategory,
    difficulty,
    type: "multiple_choice",
    prompt: decodeHtml(raw.question),
    options: options.map(decodeHtml),
    correctIndex: correctIndex < 0 ? 0 : correctIndex,
    hint: "J.A.R.V.I.S. scanned open trivia archives for this one.",
    explanation: `Correct answer: ${decodeHtml(raw.correct_answer)}`,
  };
}

function decodeHtml(html: string): string {
  if (typeof window === "undefined") {
    return html
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
  }
  const el = document.createElement("textarea");
  el.innerHTML = html;
  return el.value;
}
