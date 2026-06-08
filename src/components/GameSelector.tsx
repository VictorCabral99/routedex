import { useMemo, useState, type ReactNode } from "react";
import type { VersionOption } from "../types";
import { coverUrl } from "../data/coverArt";

interface Props {
  options: VersionOption[];
  onPick: (option: VersionOption) => void;
  authSlot?: ReactNode;
}

const GEN_LABEL: Record<number, string> = {
  1: "Geração I — Kanto",
  2: "Geração II — Johto",
  3: "Geração III — Hoenn",
  4: "Geração IV — Sinnoh",
  5: "Geração V — Unova",
  6: "Geração VI — Kalos",
  7: "Geração VII — Alola",
  8: "Geração VIII — Galar",
  9: "Geração IX — Paldea",
};

function GameCard({
  option,
  onPick,
}: {
  option: VersionOption;
  onPick: (o: VersionOption) => void;
}) {
  const [failed, setFailed] = useState(false);
  const cover = coverUrl(option.version);
  const showImage = cover && !failed;

  return (
    <button
      onClick={() => onPick(option)}
      className="group overflow-hidden rounded-2xl border border-slate-700 bg-slate-800/40 text-left transition hover:-translate-y-1 hover:border-sky-500/70 hover:shadow-lg hover:shadow-sky-500/10"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-900">
        {showImage ? (
          <img
            src={cover}
            alt={`Capa de Pokémon ${option.versionDisplay}`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 p-3 text-center">
            <span className="text-lg font-bold text-slate-200">
              {option.versionDisplay}
            </span>
          </div>
        )}
      </div>
      <div className="px-3 py-2">
        <span className="block text-sm font-semibold text-slate-100">
          {option.versionDisplay}
        </span>
        <span className="block text-xs text-slate-400">
          {option.versionGroupDisplay}
        </span>
      </div>
    </button>
  );
}

export function GameSelector({ options, onPick, authSlot }: Props) {
  const grouped = useMemo(() => {
    const map = new Map<number, VersionOption[]>();
    for (const o of options) {
      if (!map.has(o.generation)) map.set(o.generation, []);
      map.get(o.generation)!.push(o);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [options]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {authSlot && <div className="mb-2 flex justify-end">{authSlot}</div>}
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">
          Route<span className="text-sky-400">Dex</span>
        </h1>
        <p className="mt-2 text-slate-400">
          Escolha o jogo e capture todos os Pokémon de cada rota — andando,
          surfando, pescando e mais — antes de seguir em frente.
        </p>
      </header>

      <div className="space-y-8">
        {grouped.map(([gen, opts]) => (
          <section key={gen}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
              {GEN_LABEL[gen] ?? `Geração ${gen}`}
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {opts.map((o) => (
                <GameCard key={o.version} option={o} onPick={onPick} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="mt-10 text-center text-xs text-slate-600">
        Artes de capa: Bulbagarden Archives · Dados: PokeAPI
      </footer>
    </div>
  );
}
