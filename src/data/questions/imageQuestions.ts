import type { TriviaQuestion } from "@/types/trivia";

/**
 * Image prompts identify visuals — avoid repeating nickname facts already in text banks.
 * Each difficulty uses distinct subjects (no shared image URLs across tiers).
 */
export const imageQuestions: TriviaQuestion[] = [
  {
    id: "img-e-01",
    category: "movies",
    difficulty: "easy",
    type: "deblur",
    prompt: "De-blur the hero — who is behind the mist?",
    options: ["Iron Man", "Captain America", "Spider-Man", "Hulk"],
    correctIndex: 2,
    hint: "Your friendly neighborhood wall-crawler.",
    imageUrl:
      "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-e-02",
    category: "movies",
    difficulty: "easy",
    type: "deblur",
    prompt: "De-blur the armored hero — who wears this red-and-gold suit?",
    options: ["War Machine", "Iron Man", "Rescue", "Ultron"],
    correctIndex: 1,
    hint: "Arc reactor in the chest.",
    imageUrl:
      "https://images.unsplash.com/photo-1608889175250-c3b0c1667d3a?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-e-03",
    category: "comics",
    difficulty: "easy",
    type: "emblem",
    prompt: "Match the figure — which hero is shown here?",
    options: ["Miles Morales", "Spider-Man", "Venom", "Deadpool"],
    correctIndex: 1,
    hint: "Red-and-blue classic look.",
    imageUrl:
      "https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-e-04",
    category: "movies",
    difficulty: "easy",
    type: "deblur",
    prompt: "De-blur the hero — which Avenger energy is this?",
    options: ["Thor", "Captain America", "Hawkeye", "Falcon"],
    correctIndex: 1,
    hint: "Stars and stripes on the shield.",
    imageUrl:
      "https://images.unsplash.com/photo-1608889175123-8ee362201f81?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-m-01",
    category: "comics",
    difficulty: "medium",
    type: "deblur",
    prompt: "De-blur the figure — which anti-hero in red is this?",
    options: ["Daredevil", "Deadpool", "Spider-Man", "Scarlet Spider"],
    correctIndex: 1,
    hint: "Katana-wielding regenerative mercenary.",
    imageUrl:
      "https://images.unsplash.com/photo-1608889335941-32ac5f2041b9?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-m-02",
    category: "comics",
    difficulty: "medium",
    type: "emblem",
    prompt: "Identify the comic-cover energy — which character vibe is this?",
    options: ["Doctor Strange", "Scarlet Witch", "Thanos", "Loki"],
    correctIndex: 2,
    hint: "Purple titan, Infinity obsession.",
    imageUrl:
      "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-m-03",
    category: "movies",
    difficulty: "medium",
    type: "emblem",
    prompt: "Match the cosmic vibe — which Guardians energy is this?",
    options: ["Nova Corps", "Guardians of the Galaxy", "S.H.I.E.L.D.", "Hydra"],
    correctIndex: 1,
    hint: "A mixtape and a talking raccoon.",
    imageUrl:
      "https://images.unsplash.com/photo-1534809027769-b00d750a6bac?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-m-04",
    category: "tv",
    difficulty: "medium",
    type: "deblur",
    prompt: "De-blur the figure — which masked street-level hero vibe is this?",
    options: ["Moon Knight", "Daredevil", "Punisher", "Luke Cage"],
    correctIndex: 1,
    hint: "Blind lawyer by day; rooftops by night.",
    imageUrl:
      "https://images.unsplash.com/photo-1551269901-5c5e14c25df7?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-h-01",
    category: "comics",
    difficulty: "hard",
    type: "deblur",
    prompt: "De-blur the scene — which mystic/chaos energy is this?",
    options: ["Tesseract", "Scarlet Witch hex", "Quantum Realm", "Dark Dimension"],
    correctIndex: 1,
    hint: "Reality-warping scarlet energy.",
    imageUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-h-02",
    category: "movies",
    difficulty: "hard",
    type: "emblem",
    prompt: "Identify the faction by this high-tech orbital HUD aesthetic.",
    options: ["Hydra", "S.H.I.E.L.D.", "A.I.M.", "Ten Rings"],
    correctIndex: 1,
    hint: "Helicarriers and Level 7 clearance.",
    imageUrl:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-h-03",
    category: "comics",
    difficulty: "hard",
    type: "emblem",
    prompt: "Match the cover energy — which cosmic-scale threat vibe is this?",
    options: ["Ego", "Galactus", "Annihilus", "Knull"],
    correctIndex: 1,
    hint: "Planet-sized hunger, heralds optional.",
    imageUrl:
      "https://images.unsplash.com/photo-1616530940355-351fabd9524b?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "img-h-04",
    category: "movies",
    difficulty: "hard",
    type: "emblem",
    prompt: "Match the deep-space aesthetic — which MCU location vibe fits best?",
    options: ["Knowhere", "Asgard", "Sokovia", "Malibu"],
    correctIndex: 0,
    hint: "A severed Celestial head turned mining colony.",
    imageUrl:
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1400&q=85",
  },
];
