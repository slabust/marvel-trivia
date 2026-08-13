import type { AnswerRecord, Category, CategoryStats, RankTier } from "@/types/trivia";
import type { UniverseId } from "@/types/universe";
import { UNIVERSE_THEMES } from "@/types/universe";

export function getMultiplier(streak: number): number {
  if (streak >= 5) return 2;
  if (streak >= 3) return 1.5;
  return 1;
}

export function pointsForAnswer(params: {
  correct: boolean;
  difficulty: "easy" | "medium" | "hard";
  multiplier: number;
  timeLeft: number;
  timerEnabled: boolean;
}): number {
  if (!params.correct) return 0;
  const base =
    params.difficulty === "hard" ? 150 : params.difficulty === "medium" ? 100 : 75;
  const speedBonus =
    params.timerEnabled && params.timeLeft > 0
      ? Math.round((params.timeLeft / 15) * 50)
      : 25;
  return Math.round((base + speedBonus) * params.multiplier);
}

export function getRank(
  correctCount: number,
  total: number,
  universe: UniverseId = "marvel",
): RankTier {
  const ranks = UNIVERSE_THEMES[universe].ranks;
  if (total === 0) return ranks.low;
  const ratio = correctCount / total;
  if (ratio >= 0.8) return ranks.top;
  if (ratio >= 0.45) return ranks.mid;
  return ranks.low;
}

export function buildCategoryStats(answers: AnswerRecord[]): CategoryStats[] {
  const map = new Map<Category, { correct: number; total: number }>();
  for (const a of answers) {
    const curr = map.get(a.category) ?? { correct: 0, total: 0 };
    curr.total += 1;
    if (a.correct) curr.correct += 1;
    map.set(a.category, curr);
  }
  return [...map.entries()].map(([category, stats]) => ({
    category,
    ...stats,
  }));
}

export function averageResponseMs(answers: AnswerRecord[]): number {
  if (answers.length === 0) return 0;
  const sum = answers.reduce((acc, a) => acc + a.responseMs, 0);
  return Math.round(sum / answers.length);
}
