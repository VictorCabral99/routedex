/**
 * Curated map of which areas connect to which, per region — data the PokeAPI
 * does NOT provide (Bulbapedia-style "connecting areas").
 *
 * Connections are geographic, so they are keyed by region and shared across all
 * game versions of that region (e.g. Red/Blue/Yellow/FireRed/LeafGreen = kanto).
 *
 * Keys are PokeAPI location slugs. Edges are undirected: list each pair once and
 * the adjacency is expanded in both directions automatically.
 */

type Edge = [string, string];

const KANTO_EDGES: Edge[] = [
  ["pallet-town", "kanto-route-1"],
  ["pallet-town", "kanto-sea-route-21"],
  ["kanto-route-1", "viridian-city"],
  ["viridian-city", "kanto-route-2"],
  ["viridian-city", "kanto-route-22"],
  ["kanto-route-22", "kanto-route-23"],
  ["kanto-route-23", "kanto-victory-road-1"],
  ["kanto-victory-road-1", "kanto-victory-road-2"],
  ["kanto-victory-road-2", "indigo-plateau"],
  ["kanto-route-23", "indigo-plateau"],
  ["kanto-route-2", "viridian-forest"],
  ["kanto-route-2", "pewter-city"],
  ["kanto-route-2", "digletts-cave"],
  ["pewter-city", "kanto-route-3"],
  ["kanto-route-3", "mt-moon"],
  ["mt-moon", "kanto-route-4"],
  ["kanto-route-3", "kanto-route-4"],
  ["kanto-route-4", "cerulean-city"],
  ["cerulean-city", "kanto-route-5"],
  ["cerulean-city", "kanto-route-9"],
  ["cerulean-city", "kanto-route-24"],
  ["cerulean-city", "cerulean-cave"],
  ["kanto-route-24", "kanto-route-25"],
  ["kanto-route-9", "kanto-route-10"],
  ["kanto-route-10", "rock-tunnel"],
  ["kanto-route-10", "kanto-power-plant"],
  ["kanto-route-10", "lavender-town"],
  ["lavender-town", "pokemon-tower"],
  ["lavender-town", "kanto-route-8"],
  ["lavender-town", "kanto-route-12"],
  ["kanto-route-5", "saffron-city"],
  ["kanto-route-5", "kanto-underground-path"],
  ["kanto-route-6", "kanto-underground-path"],
  ["kanto-route-7", "kanto-underground-path"],
  ["kanto-route-8", "kanto-underground-path"],
  ["saffron-city", "kanto-route-6"],
  ["saffron-city", "kanto-route-7"],
  ["saffron-city", "kanto-route-8"],
  ["kanto-route-6", "vermilion-city"],
  ["vermilion-city", "kanto-route-11"],
  ["vermilion-city", "ss-anne"],
  ["vermilion-city", "digletts-cave"],
  ["kanto-route-11", "digletts-cave"],
  ["kanto-route-11", "kanto-route-12"],
  ["kanto-route-12", "kanto-route-13"],
  ["kanto-route-13", "kanto-route-14"],
  ["kanto-route-14", "kanto-route-15"],
  ["kanto-route-15", "fuchsia-city"],
  ["kanto-route-16", "celadon-city"],
  ["kanto-route-16", "kanto-route-17"],
  ["kanto-route-17", "kanto-route-18"],
  ["kanto-route-18", "fuchsia-city"],
  ["celadon-city", "kanto-route-7"],
  ["fuchsia-city", "kanto-safari-zone"],
  ["fuchsia-city", "kanto-sea-route-19"],
  ["kanto-sea-route-19", "kanto-sea-route-20"],
  ["kanto-sea-route-20", "seafoam-islands"],
  ["kanto-sea-route-20", "cinnabar-island"],
  ["cinnabar-island", "pokemon-mansion"],
  ["cinnabar-island", "kanto-sea-route-21"],
];

export type RegionConnections = Record<string, string[]>;

function edgesToAdjacency(edges: Edge[]): RegionConnections {
  const adj: RegionConnections = {};
  const add = (a: string, b: string) => {
    (adj[a] ??= []).push(b);
  };
  for (const [a, b] of edges) {
    add(a, b);
    add(b, a);
  }
  return adj;
}

const CONNECTIONS: Record<string, RegionConnections> = {
  kanto: edgesToAdjacency(KANTO_EDGES),
};

/** Returns neighboring location slugs for a location across the given regions. */
export function getConnections(
  regionNames: string[],
  locationName: string
): string[] {
  const out = new Set<string>();
  for (const region of regionNames) {
    const adj = CONNECTIONS[region];
    if (!adj) continue;
    for (const n of adj[locationName] ?? []) out.add(n);
  }
  return [...out];
}

/** Whether any connection data exists for the given regions. */
export function hasConnectionData(regionNames: string[]): boolean {
  return regionNames.some((r) => r in CONNECTIONS);
}
