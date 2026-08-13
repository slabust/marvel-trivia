import type { UniverseId } from "@/types/universe";

export type Difficulty = "easy" | "medium" | "hard";
export type Category = "movies" | "comics" | "tv";
export type QuestionType =
  | "multiple_choice"
  | "deblur"
  | "who_said_it"
  | "emblem";

export type QuestionLength = 5 | 10 | 20 | "endless";

export interface TriviaQuestion {
  id: string;
  category: Category;
  difficulty: Difficulty;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  /** Direct CDN image URL for deblur / emblem questions */
  imageUrl?: string;
  quote?: string;
  explanation?: string;
}

export interface GameConfig {
  difficulty: Difficulty;
  categories: Category[];
  questionLength: QuestionLength;
  timerEnabled: boolean;
  universe: UniverseId;
}

export interface PowerUpState {
  thanosSnap: boolean;
  timeStone: boolean;
  jarvisHint: boolean;
}

export interface AnswerRecord {
  questionId: string;
  prompt: string;
  category: Category;
  correct: boolean;
  selectedIndex: number | null;
  correctIndex: number;
  options: string[];
  responseMs: number;
  timedOut: boolean;
}

export interface CategoryStats {
  category: Category;
  correct: number;
  total: number;
}

export type GamePhase = "setup" | "playing" | "results";

export type RankTier = string;

export interface GameResults {
  score: number;
  totalAnswered: number;
  correctCount: number;
  streakBest: number;
  avgResponseMs: number;
  rank: RankTier;
  categoryStats: CategoryStats[];
  answers: AnswerRecord[];
}

export interface GameState {
  phase: GamePhase;
  config: GameConfig | null;
  questions: TriviaQuestion[];
  currentIndex: number;
  score: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  timeLeft: number;
  powerUps: PowerUpState;
  removedOptions: number[];
  hintVisible: boolean;
  answers: AnswerRecord[];
  questionStartedAt: number;
  isAnswering: boolean;
  lastFeedback: "correct" | "wrong" | "timeout" | null;
  pointsPopup: number | null;
}
