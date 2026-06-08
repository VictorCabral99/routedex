import type { MethodCategory } from "../types";

/**
 * Maps PokeAPI encounter-method names to the gameplay categories
 * the tracker groups by (one tab each).
 */
const METHOD_MAP: Record<string, MethodCategory> = {
  walk: "walking",
  "dark-grass": "walking",
  "grass-spots": "walking",
  "cave-spots": "walking",
  "bridge-spots": "walking",
  "yellow-flowers": "walking",
  "purple-flowers": "walking",
  "red-flowers": "walking",
  "rough-terrain": "walking",
  "tall-grass": "walking",
  "land": "walking",

  surf: "surfing",
  "surf-spots": "surfing",

  "old-rod": "fishing",
  "good-rod": "fishing",
  "super-rod": "fishing",
  "super-rod-spots": "fishing",
  "fishing": "fishing",

  headbutt: "headbutt",
  "headbutt-low": "headbutt",
  "headbutt-normal": "headbutt",
  "headbutt-high": "headbutt",

  "rock-smash": "rock-smash",
};

export function categorizeMethod(methodName: string): MethodCategory {
  return METHOD_MAP[methodName] ?? "other";
}

export const METHOD_ORDER: MethodCategory[] = [
  "walking",
  "surfing",
  "fishing",
  "headbutt",
  "rock-smash",
  "other",
];

export const METHOD_META: Record<
  MethodCategory,
  { label: string; icon: string; accent: string }
> = {
  walking: { label: "Andando", icon: "🌿", accent: "#22c55e" },
  surfing: { label: "Surfando", icon: "🌊", accent: "#38bdf8" },
  fishing: { label: "Pescando", icon: "🎣", accent: "#818cf8" },
  headbutt: { label: "Árvore / Headbutt", icon: "🌳", accent: "#a3e635" },
  "rock-smash": { label: "Rock Smash", icon: "🪨", accent: "#f59e0b" },
  other: { label: "Outros", icon: "✨", accent: "#e879f9" },
};
