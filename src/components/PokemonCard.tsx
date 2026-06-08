import type { PokemonEncounter } from "../types";
import { levelRange, spriteUrl, titleize } from "../lib/format";

interface Props {
  enc: PokemonEncounter;
  caught: boolean;
  onToggle: () => void;
}

function chanceColor(chance: number): string {
  if (chance >= 40) return "#22c55e";
  if (chance >= 15) return "#eab308";
  if (chance >= 5) return "#f97316";
  return "#ef4444";
}

export function PokemonCard({ enc, caught, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      className={`group relative flex flex-col items-center gap-1 rounded-2xl border p-3 text-center transition-all ${
        caught
          ? "border-emerald-500/60 bg-emerald-500/10"
          : "border-slate-700/70 bg-slate-800/40 hover:border-slate-500 hover:bg-slate-800/80"
      }`}
    >
      <span
        className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border text-[11px] transition ${
          caught
            ? "border-emerald-400 bg-emerald-500 text-white"
            : "border-slate-600 text-transparent group-hover:border-slate-400"
        }`}
      >
        ✓
      </span>

      <div className="relative">
        <img
          src={spriteUrl(enc.id)}
          alt={enc.name}
          loading="lazy"
          width={72}
          height={72}
          className={`h-[72px] w-[72px] object-contain transition ${
            caught ? "" : "grayscale-[55%] opacity-90 group-hover:grayscale-0"
          }`}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.visibility = "hidden";
          }}
        />
      </div>

      <span className="text-sm font-medium text-slate-100">
        {titleize(enc.name)}
      </span>

      <span className="flex items-center gap-1 text-xs font-semibold">
        <span style={{ color: chanceColor(enc.chance) }}>{enc.chance}%</span>
        {!!enc.minLevel && (
          <span className="text-slate-400">· {levelRange(enc.minLevel, enc.maxLevel)}</span>
        )}
      </span>

      {enc.conditions.length > 0 && (
        <span className="text-[10px] leading-tight text-slate-400">
          {enc.conditions.join(", ")}
        </span>
      )}
    </button>
  );
}
