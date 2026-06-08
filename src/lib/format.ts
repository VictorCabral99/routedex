/** Turns "diamond-pearl" / "mt-coronet" into "Diamond Pearl" / "Mt Coronet". */
export function titleize(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Removes the redundant "-area" suffix some location-area names carry. */
export function cleanLocationName(slug: string): string {
  return titleize(slug.replace(/-area$/, ""));
}

/** Parses the national-dex id out of a pokemon resource url. */
export function idFromUrl(url: string): number {
  const m = url.match(/\/(\d+)\/?$/);
  return m ? Number(m[1]) : 0;
}

export function spriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

export function levelRange(min: number, max: number): string {
  if (!min && !max) return "";
  if (min === max) return `Nv. ${min}`;
  return `Nv. ${min}–${max}`;
}
