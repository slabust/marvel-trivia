export interface MarvelLocation {
  id: string;
  name: string;
  subtitle: string;
  /** Cinematic MCU-style scene image under /public */
  image: string;
  clue: string;
  distractors: string[];
}

export interface LocationRoundResult {
  locationId: string;
  correct: boolean;
  guessedName: string;
  correctName: string;
  responseMs: number;
}
