export type MethodCategory =
  | "walking"
  | "surfing"
  | "fishing"
  | "headbutt"
  | "rock-smash"
  | "other";

export interface PokemonEncounter {
  /** lowercase api name, e.g. "psyduck" */
  name: string;
  /** national dex id (parsed from the pokemon url) */
  id: number;
  /** aggregated chance (0-100) to meet this pokemon with this method */
  chance: number;
  minLevel: number;
  maxLevel: number;
  /** optional conditions like time of day / season */
  conditions: string[];
}

export type MethodBuckets = Record<MethodCategory, PokemonEncounter[]>;

export interface GameLocation {
  /** location-area aware key, unique */
  key: string;
  /** raw location api name */
  name: string;
  displayName: string;
  methods: MethodBuckets;
  /** distinct pokemon ids found anywhere in this location */
  pokemonIds: number[];
}

export interface GameIndex {
  versionName: string;
  versionDisplay: string;
  versionGroup: string;
  regionNames: string[];
  locations: GameLocation[];
  /** distinct pokemon ids encounterable across the whole game */
  totalPokemonIds: number[];
  builtAt: number;
}

export interface VersionOption {
  versionGroup: string;
  versionGroupDisplay: string;
  version: string;
  versionDisplay: string;
  generation: number;
  /** release-order index used to keep paired games adjacent */
  order: number;
}
