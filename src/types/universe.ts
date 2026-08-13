export type UniverseId = "marvel" | "dc";

export interface UniverseTheme {
  id: UniverseId;
  name: string;
  tagline: string;
  /** Primary CTA / accent */
  primary: string;
  /** Secondary accent (gold / yellow) */
  accent: string;
  /** Tertiary accent */
  tertiary: string;
  setupEyebrow: string;
  startLabel: string;
  startingLabel: string;
  assistantName: string;
  powerUps: {
    eliminate: string;
    time: string;
    hint: string;
  };
  ranks: {
    top: string;
    mid: string;
    low: string;
  };
  categories: {
    movies: string;
    comics: string;
    tv: string;
  };
  difficulties: {
    easy: string;
    medium: string;
    hard: string;
  };
}

export const UNIVERSE_THEMES: Record<UniverseId, UniverseTheme> = {
  marvel: {
    id: "marvel",
    name: "Marvel",
    tagline: "Assemble your knowledge across the Multiverse.",
    primary: "#E62429",
    accent: "#FFD700",
    tertiary: "#8A2BE2",
    setupEyebrow: "Stark Industries · Trivia Protocols",
    startLabel: "Assemble!",
    startingLabel: "Assembling...",
    assistantName: "J.A.R.V.I.S.",
    powerUps: {
      eliminate: "Thanos Snap",
      time: "Time Stone",
      hint: "J.A.R.V.I.S. Hint",
    },
    ranks: {
      top: "Earth's Mightiest Hero",
      mid: "S.H.I.E.L.D. Agent",
      low: "Wiped out by the Snap",
    },
    categories: {
      movies: "Movies (MCU)",
      comics: "Comics",
      tv: "TV Shows",
    },
    difficulties: {
      easy: "S.H.I.E.L.D. Recruit",
      medium: "Avenger",
      hard: "Multiverse Master",
    },
  },
  dc: {
    id: "dc",
    name: "DC",
    tagline: "Truth, justice, and trivia that hits harder than Kryptonite.",
    primary: "#0476F2",
    accent: "#FECB00",
    tertiary: "#9B59B6",
    setupEyebrow: "Watchtower · Mission Briefing",
    startLabel: "To the League!",
    startingLabel: "Summoning...",
    assistantName: "Watchtower AI",
    powerUps: {
      eliminate: "Kryptonite Strike",
      time: "Speed Force",
      hint: "Oracle Hint",
    },
    ranks: {
      top: "Founding League Member",
      mid: "Gotham Detective",
      low: "Arkham Inmate",
    },
    categories: {
      movies: "Movies (DCEU)",
      comics: "Comics",
      tv: "TV Shows",
    },
    difficulties: {
      easy: "Metropolis Intern",
      medium: "Justice Leaguer",
      hard: "Batman-level Prep",
    },
  },
};
