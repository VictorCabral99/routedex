import { useMemo, useState } from "react";
import type { GameLocation } from "../types";
import { ProgressBar } from "./ProgressBar";

interface Props {
  locations: GameLocation[];
  selectedKey: string | null;
  has: (id: number) => boolean;
  onSelect: (key: string) => void;
}

export function LocationNav({ locations, selectedKey, has, onSelect }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter((l) => l.displayName.toLowerCase().includes(q));
  }, [locations, query]);

  return (
    <div className="flex h-full flex-col gap-3">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar local..."
        className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
      />
      <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
        {filtered.map((loc) => {
          const total = loc.pokemonIds.length;
          const done = loc.pokemonIds.filter((id) => has(id)).length;
          const complete = total > 0 && done === total;
          const isActive = loc.key === selectedKey;
          return (
            <button
              key={loc.key}
              onClick={() => onSelect(loc.key)}
              className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                isActive
                  ? "border-sky-500/70 bg-sky-500/10"
                  : "border-transparent bg-slate-800/40 hover:bg-slate-800/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-slate-100">
                  {complete && <span className="mr-1">🏆</span>}
                  {loc.displayName}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-slate-400">
                  {done}/{total}
                </span>
              </div>
              <div className="mt-1.5">
                <ProgressBar value={done} total={total} height={5} />
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <p className="px-2 py-6 text-center text-sm text-slate-500">
            Nenhum local encontrado.
          </p>
        )}
      </div>
    </div>
  );
}
