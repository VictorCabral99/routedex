import { useEffect, useMemo, useState } from "react";
import type { GameLocation, MethodCategory } from "../types";
import { METHOD_META, METHOD_ORDER } from "../lib/methods";
import { PokemonCard } from "./PokemonCard";
import { ProgressBar } from "./ProgressBar";

interface Props {
  location: GameLocation;
  has: (id: number) => boolean;
  toggle: (id: number) => void;
  setMany: (ids: number[], value: boolean) => void;
}

export function MethodTabs({ location, has, toggle, setMany }: Props) {
  const available = useMemo(
    () => METHOD_ORDER.filter((c) => location.methods[c].length > 0),
    [location]
  );

  const [active, setActive] = useState<MethodCategory>(available[0] ?? "walking");

  useEffect(() => {
    if (!available.includes(active)) setActive(available[0] ?? "walking");
  }, [available, active]);

  const list = location.methods[active] ?? [];
  const distinctIds = useMemo(() => list.map((e) => e.id), [list]);
  const caughtInTab = distinctIds.filter((id) => has(id)).length;
  const allCaught = distinctIds.length > 0 && caughtInTab === distinctIds.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {available.map((cat) => {
          const meta = METHOD_META[cat];
          const ids = location.methods[cat].map((e) => e.id);
          const done = ids.filter((id) => has(id)).length;
          const isActive = cat === active;
          return (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                isActive
                  ? "border-transparent text-slate-900"
                  : "border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800"
              }`}
              style={isActive ? { background: meta.accent } : undefined}
            >
              <span>{meta.icon}</span>
              <span className="font-medium">{meta.label}</span>
              <span
                className={`rounded-full px-1.5 text-xs tabular-nums ${
                  isActive ? "bg-black/15" : "bg-slate-700/70"
                }`}
              >
                {done}/{ids.length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <ProgressBar
          value={caughtInTab}
          total={distinctIds.length}
          accent={METHOD_META[active].accent}
          showLabel
          height={10}
        />
        <button
          onClick={() => setMany(distinctIds, !allCaught)}
          className="whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
        >
          {allCaught ? "Desmarcar tudo" : "Marcar tudo"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {list.map((enc) => (
          <PokemonCard
            key={`${enc.id}-${enc.name}`}
            enc={enc}
            caught={has(enc.id)}
            onToggle={() => toggle(enc.id)}
          />
        ))}
      </div>
    </div>
  );
}
