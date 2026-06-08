import type {
  GameIndex,
  GameLocation,
  MethodBuckets,
  MethodCategory,
  PokemonEncounter,
  VersionOption,
} from "../types";
import { cleanLocationName, idFromUrl, titleize } from "../lib/format";
import { categorizeMethod } from "../lib/methods";

const BASE = "https://pokeapi.co/api/v2";

const memCache = new Map<string, unknown>();

async function getJson<T>(url: string): Promise<T> {
  if (memCache.has(url)) return memCache.get(url) as T;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} on ${url}`);
  const data = (await res.json()) as T;
  memCache.set(url, data);
  return data;
}

/** Runs `worker` over `items` with a bounded number of concurrent tasks. */
async function pool<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>,
  onTick?: () => void
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const runners = new Array(Math.min(limit, items.length))
    .fill(0)
    .map(async () => {
      while (cursor < items.length) {
        const i = cursor++;
        results[i] = await worker(items[i], i);
        onTick?.();
      }
    });
  await Promise.all(runners);
  return results;
}

interface NamedApiResource {
  name: string;
  url: string;
}
interface ListResponse {
  results: NamedApiResource[];
}
interface VersionGroupDetail {
  name: string;
  generation: NamedApiResource;
  versions: NamedApiResource[];
  regions: NamedApiResource[];
}
interface RegionDetail {
  name: string;
  locations: NamedApiResource[];
}
interface LocationDetail {
  name: string;
  areas: NamedApiResource[];
}
interface EncounterDetail {
  chance: number;
  min_level: number;
  max_level: number;
  method: NamedApiResource;
  condition_values: NamedApiResource[];
}
interface AreaVersionDetail {
  version: NamedApiResource;
  max_chance: number;
  encounter_details: EncounterDetail[];
}
interface AreaEncounter {
  pokemon: NamedApiResource;
  version_details: AreaVersionDetail[];
}
interface LocationAreaDetail {
  name: string;
  location: NamedApiResource;
  pokemon_encounters: AreaEncounter[];
}

function genNumber(name: string): number {
  const map: Record<string, number> = {
    "generation-i": 1,
    "generation-ii": 2,
    "generation-iii": 3,
    "generation-iv": 4,
    "generation-v": 5,
    "generation-vi": 6,
    "generation-vii": 7,
    "generation-viii": 8,
    "generation-ix": 9,
  };
  return map[name] ?? 99;
}

const VERSIONS_CACHE_KEY = "routedex:versions:v2";

/** All selectable games (one entry per individual version), grouped-ready. */
export async function getVersionOptions(): Promise<VersionOption[]> {
  const cached = localStorage.getItem(VERSIONS_CACHE_KEY);
  if (cached) {
    try {
      return JSON.parse(cached) as VersionOption[];
    } catch {
      /* ignore corrupt cache */
    }
  }

  const list = await getJson<ListResponse>(`${BASE}/version-group?limit=100`);
  const details = await pool(list.results, 12, (r) =>
    getJson<VersionGroupDetail>(r.url)
  );

  const options: VersionOption[] = [];
  let order = 0;
  for (const vg of details) {
    if (vg.regions.length === 0) continue; // skip groups without encounter regions
    if (vg.name.includes("japan")) continue; // skip Japan-only releases
    const generation = genNumber(vg.generation.name);
    // preserve API order within a group (canonical pair order, e.g. Sword→Shield)
    for (const v of vg.versions) {
      options.push({
        versionGroup: vg.name,
        versionGroupDisplay: titleize(vg.name),
        version: v.name,
        versionDisplay: titleize(v.name),
        generation,
        order: order++,
      });
    }
  }
  // group by generation for the headers, keeping release/pair order within each
  options.sort((a, b) => a.generation - b.generation || a.order - b.order);
  localStorage.setItem(VERSIONS_CACHE_KEY, JSON.stringify(options));
  return options;
}

function emptyBuckets(): MethodBuckets {
  return {
    walking: [],
    surfing: [],
    fishing: [],
    headbutt: [],
    "rock-smash": [],
    other: [],
  };
}

export interface BuildProgress {
  phase: string;
  done: number;
  total: number;
}

const indexCacheKey = (version: string) => `routedex:index:${version}:v1`;

export function loadCachedIndex(version: string): GameIndex | null {
  const raw = localStorage.getItem(indexCacheKey(version));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as GameIndex;
  } catch {
    return null;
  }
}

export function clearCachedIndex(version: string): void {
  localStorage.removeItem(indexCacheKey(version));
}

/**
 * Crawls every location-area of the game's region(s) once and builds a compact,
 * cached index with per-location encounters grouped by method category.
 */
export async function buildGameIndex(
  option: VersionOption,
  onProgress: (p: BuildProgress) => void
): Promise<GameIndex> {
  const cached = loadCachedIndex(option.version);
  if (cached) {
    onProgress({ phase: "Pronto (cache)", done: 1, total: 1 });
    return cached;
  }

  onProgress({ phase: "Carregando regiões", done: 0, total: 1 });
  const vg = await getJson<VersionGroupDetail>(
    `${BASE}/version-group/${option.versionGroup}`
  );

  // 1. collect every location across the game's regions
  const locationRes: NamedApiResource[] = [];
  for (const region of vg.regions) {
    const detail = await getJson<RegionDetail>(region.url);
    locationRes.push(...detail.locations);
  }

  // 2. expand each location into its areas
  let locDone = 0;
  const locationDetails = await pool(
    locationRes,
    12,
    (r) => getJson<LocationDetail>(r.url),
    () =>
      onProgress({
        phase: "Mapeando locais",
        done: ++locDone,
        total: locationRes.length,
      })
  );

  // build area -> owning location map
  const areaTasks: { area: NamedApiResource; location: LocationDetail }[] = [];
  for (const loc of locationDetails) {
    for (const area of loc.areas) areaTasks.push({ area, location: loc });
  }

  // 3. fetch each area's encounters
  let areaDone = 0;
  const areaDetails = await pool(
    areaTasks,
    12,
    (t) => getJson<LocationAreaDetail>(t.area.url),
    () =>
      onProgress({
        phase: "Lendo encontros",
        done: ++areaDone,
        total: areaTasks.length,
      })
  );

  // 4. aggregate encounters per location, grouped by method category
  const byLocation = new Map<
    string,
    {
      name: string;
      // category -> pokemonId -> accumulator
      acc: Record<MethodCategory, Map<number, PokemonEncounter>>;
    }
  >();

  areaDetails.forEach((area, i) => {
    const locName = areaTasks[i].location.name;
    if (!byLocation.has(locName)) {
      byLocation.set(locName, {
        name: locName,
        acc: {
          walking: new Map(),
          surfing: new Map(),
          fishing: new Map(),
          headbutt: new Map(),
          "rock-smash": new Map(),
          other: new Map(),
        },
      });
    }
    const entry = byLocation.get(locName)!;

    for (const enc of area.pokemon_encounters) {
      const vd = enc.version_details.find(
        (v) => v.version.name === option.version
      );
      if (!vd) continue;
      const pid = idFromUrl(enc.pokemon.url);

      for (const det of vd.encounter_details) {
        const cat = categorizeMethod(det.method.name);
        const bucket = entry.acc[cat];
        const existing = bucket.get(pid);
        const conditions = det.condition_values.map((c) => titleize(c.name));
        if (existing) {
          existing.chance = Math.min(100, existing.chance + det.chance);
          existing.minLevel = Math.min(existing.minLevel, det.min_level);
          existing.maxLevel = Math.max(existing.maxLevel, det.max_level);
          for (const c of conditions)
            if (!existing.conditions.includes(c)) existing.conditions.push(c);
        } else {
          bucket.set(pid, {
            name: enc.pokemon.name,
            id: pid,
            chance: Math.min(100, det.chance),
            minLevel: det.min_level,
            maxLevel: det.max_level,
            conditions,
          });
        }
      }
    }
  });

  // 5. finalize structure
  const locations: GameLocation[] = [];
  const totalIds = new Set<number>();

  for (const { name, acc } of byLocation.values()) {
    const methods = emptyBuckets();
    const pokemonIds = new Set<number>();
    let hasAny = false;
    (Object.keys(acc) as MethodCategory[]).forEach((cat) => {
      const arr = [...acc[cat].values()].sort((a, b) => b.chance - a.chance);
      methods[cat] = arr;
      for (const p of arr) {
        pokemonIds.add(p.id);
        totalIds.add(p.id);
        hasAny = true;
      }
    });
    if (!hasAny) continue; // skip locations with no wild encounters in this version
    locations.push({
      key: name,
      name,
      displayName: cleanLocationName(name),
      methods,
      pokemonIds: [...pokemonIds],
    });
  }

  locations.sort((a, b) => a.displayName.localeCompare(b.displayName));

  const index: GameIndex = {
    versionName: option.version,
    versionDisplay: option.versionDisplay,
    versionGroup: option.versionGroup,
    regionNames: vg.regions.map((r) => r.name),
    locations,
    totalPokemonIds: [...totalIds],
    builtAt: Date.now(),
  };

  try {
    localStorage.setItem(indexCacheKey(option.version), JSON.stringify(index));
  } catch {
    /* storage full — index still usable in-memory */
  }
  onProgress({ phase: "Concluído", done: 1, total: 1 });
  return index;
}
