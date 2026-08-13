import type { MarvelLocation } from "@/types/location";

/**
 * Location rounds — guess the MCU place from official movie stills / promotional frames.
 */
export const MARVEL_LOCATIONS: MarvelLocation[] = [
  {
    id: "loc-wakanda",
    name: "Wakanda",
    subtitle: "Birnin Zana · Black Panther",
    image: "/locations/scene-wakanda-5.jpg",
    clue: "Golden city lights glow in a mountain valley beneath a panther overlook.",
    distractors: ["Asgard", "Sokovia", "Talokan"],
  },
  {
    id: "loc-warrior-falls",
    name: "Warrior Falls",
    subtitle: "Challenge waters · Black Panther",
    image: "/locations/loc-wakanda-c.jpg",
    clue: "Ritual combat in a waterfall pool while Dora Milaje watch from the rocks.",
    distractors: ["Wakanda borderlands", "Sokovia", "Kamar-Taj"],
  },
  {
    id: "loc-asgard",
    name: "Asgard",
    subtitle: "Realm Eternal · Thor",
    image: "/locations/scene-asgard-2.jpg",
    clue: "Golden spires rise beyond a glowing bridge over dark cosmic seas.",
    distractors: ["New Asgard", "Knowhere", "Xandar"],
  },
  {
    id: "loc-asgard-palace",
    name: "Asgard Palace",
    subtitle: "Hall of the Warriors · Thor",
    image: "/locations/scene-asgard-4.jpg",
    clue: "Polished floors etched with glowing gold knotwork and royal armor.",
    distractors: ["Sanctum Sanctorum", "Avengers Tower", "Sovereign"],
  },
  {
    id: "loc-sakaar",
    name: "Sakaar",
    subtitle: "Contest of Champions · Thor: Ragnarok",
    image: "/locations/scene-rag-1.jpg",
    clue: "A packed gladiator arena where Thor and Hulk collide mid-air.",
    distractors: ["Asgard", "Titan", "Ego"],
  },
  {
    id: "loc-titan",
    name: "Titan",
    subtitle: "Ruined homeworld · Infinity War",
    image: "/locations/loc-vormir-try.jpg",
    clue: "Orange haze, twisted wreckage, and crumbling alien ruins.",
    distractors: ["Vormir", "Sakaar", "Morag"],
  },
  {
    id: "loc-sanctum",
    name: "Sanctum Sanctorum",
    subtitle: "Bleecker Street · Doctor Strange",
    image: "/locations/scene-ds-3.jpg",
    clue: "Gothic chamber framed by the circular Window of the Worlds.",
    distractors: ["Kamar-Taj", "Avengers Tower", "Dark Dimension"],
  },
  {
    id: "loc-hong-kong",
    name: "Hong Kong",
    subtitle: "Neon sanctum battle · Doctor Strange",
    image: "/locations/loc-hongkong-a.jpg",
    clue: "Wet streets, Chinese neon signs, and orange sling-ring portals.",
    distractors: ["New York City", "Kamar-Taj", "Sokovia"],
  },
  {
    id: "loc-mirror",
    name: "Mirror Dimension",
    subtitle: "Folded cityscape · Doctor Strange",
    image: "/locations/scene-ds-6.jpg",
    clue: "Kaleidoscopic New York architecture bent into impossible geometry.",
    distractors: ["Quantum Realm", "Dark Dimension", "Ego"],
  },
  {
    id: "loc-nyc",
    name: "New York City",
    subtitle: "Battle of New York · The Avengers",
    image: "/locations/scene-av1-3.jpg",
    clue: "Chitauri invasion rubble, smoke, and Midtown skyscrapers.",
    distractors: ["Sokovia", "San Francisco", "Hong Kong"],
  },
  {
    id: "loc-avengers-tower",
    name: "Avengers Tower",
    subtitle: "Stark Tower · The Avengers",
    image: "/locations/loc-tower-a.jpg",
    clue: "A glass Midtown spire rising behind heroes in a ruined street.",
    distractors: ["Sanctum Sanctorum", "Avengers Compound", "Stark Expo"],
  },
  {
    id: "loc-compound",
    name: "Avengers Compound",
    subtitle: "Battle of Earth · Endgame",
    image: "/locations/scene-eg-7.jpg",
    clue: "Ruined upstate grounds lit by a wall of sorcerer portals.",
    distractors: ["Wakanda", "Avengers Tower", "Sokovia"],
  },
  {
    id: "loc-sokovia",
    name: "Sokovia",
    subtitle: "Floating city · Age of Ultron",
    image: "/locations/loc-sokovia-a.jpg",
    clue: "Debris-strewn streets under a sky swarming with Ultron drones.",
    distractors: ["New York City", "Wakanda", "Budapest"],
  },
  {
    id: "loc-malibu",
    name: "Malibu Mansion",
    subtitle: "Cliffside workshop · Iron Man",
    image: "/locations/scene-im-2.jpg",
    clue: "Tony tests a glowing repulsor gauntlet in a luxury kitchen lab.",
    distractors: ["Avengers Tower", "Pym Tech", "Stark Expo"],
  },
  {
    id: "loc-xandar",
    name: "Xandar",
    subtitle: "Nova Corps homeworld · Guardians of the Galaxy",
    image: "/locations/scene-gotg-3.jpg",
    clue: "Guardians posed before a vast blue world and Nova starships.",
    distractors: ["Knowhere", "Titan", "Ego"],
  },
  {
    id: "loc-kyln",
    name: "The Kyln",
    subtitle: "Nova Corps prison · Guardians of the Galaxy",
    image: "/locations/scene-gotg-4.jpg",
    clue: "A glowing biometric lineup scan of a high-security inmate.",
    distractors: ["The Raft", "Knowhere", "Sakaar"],
  },
  {
    id: "loc-milano",
    name: "The Milano",
    subtitle: "Guardians’ M-ship · Guardians Vol. 2",
    image: "/locations/scene-knowhere-1.jpg",
    clue: "A cramped cockpit packed with Guardians at the flight controls.",
    distractors: ["The Benatar", "Helicarrier", "Quinjet"],
  },
  {
    id: "loc-sovereign",
    name: "Sovereign",
    subtitle: "Golden battery vault · Guardians Vol. 2",
    image: "/locations/scene-ego-1.jpg",
    clue: "Baby Groot unspools cassette tape amid ornate gold machinery.",
    distractors: ["Knowhere", "Ego", "Xandar"],
  },
  {
    id: "loc-garden",
    name: "The Garden",
    subtitle: "Planet 0259-S · Endgame",
    image: "/locations/scene-eg-12.jpg",
    clue: "Thanos’s abandoned armor stands like a scarecrow over green hills.",
    distractors: ["Vormir", "Titan", "New Asgard"],
  },
  {
    id: "loc-san-francisco",
    name: "San Francisco",
    subtitle: "Bay night battle · Ant-Man",
    image: "/locations/scene-quantum-4.jpg",
    clue: "Tiny heroes duel on a helicopter above glittering bay lights.",
    distractors: ["New York City", "Malibu", "Quantum Realm"],
  },
  {
    id: "loc-pym-tech",
    name: "Pym Technologies",
    subtitle: "Heist corridor · Ant-Man",
    image: "/locations/scene-am-3.jpg",
    clue: "A shrunken hero rides an ant past oversized bullets mid-flight.",
    distractors: ["Stark Industries", "Quantum Realm", "Avengers Tower"],
  },
];

export function pickLocationRounds(count = 8): MarvelLocation[] {
  const shuffled = [...MARVEL_LOCATIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function buildGuessOptions(location: MarvelLocation): string[] {
  const opts = [location.name, ...location.distractors];
  return opts.sort(() => Math.random() - 0.5);
}
