/**
 * Per-game box art bundled locally in `public/covers/{version}.webp`
 * (downloaded from Bulbagarden Archives and optimized via
 * `scripts/optimize-covers.mjs`). Games not listed fall back to a styled
 * gradient card in the UI.
 */
const AVAILABLE = new Set<string>([
  "red",
  "blue",
  "yellow",
  "gold",
  "silver",
  "crystal",
  "ruby",
  "sapphire",
  "emerald",
  "firered",
  "leafgreen",
  "diamond",
  "pearl",
  "platinum",
  "heartgold",
  "soulsilver",
  "black",
  "white",
  "black-2",
  "white-2",
  "x",
  "y",
  "omega-ruby",
  "alpha-sapphire",
  "sun",
  "moon",
  "ultra-sun",
  "ultra-moon",
  "lets-go-pikachu",
  "lets-go-eevee",
  "sword",
  "shield",
  "brilliant-diamond",
  "shining-pearl",
  "legends-arceus",
  "scarlet",
  "violet",
  "colosseum",
  "xd",
]);

export function coverUrl(version: string): string | null {
  return AVAILABLE.has(version) ? `${import.meta.env.BASE_URL}covers/${version}.webp` : null;
}
