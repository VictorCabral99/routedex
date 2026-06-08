import { useEffect, useMemo, useState } from "react";
import type { BuildProgress } from "./api/pokeapi";
import {
  buildGameIndex,
  clearCachedIndex,
  getVersionOptions,
} from "./api/pokeapi";
import type { GameIndex, VersionOption } from "./types";
import { useCaught } from "./hooks/useCaught";
import { useAuth } from "./hooks/useAuth";
import { GameSelector } from "./components/GameSelector";
import { LocationNav } from "./components/LocationNav";
import { MethodTabs } from "./components/MethodTabs";
import { ProgressBar } from "./components/ProgressBar";
import { AuthBar } from "./components/AuthBar";
import { getConnections, hasConnectionData } from "./data/connections";
import type { GameLocation } from "./types";

type Status = "selecting" | "building" | "ready" | "error";

export default function App() {
  const [options, setOptions] = useState<VersionOption[]>([]);
  const [option, setOption] = useState<VersionOption | null>(null);
  const [index, setIndex] = useState<GameIndex | null>(null);
  const [status, setStatus] = useState<Status>("selecting");
  const [progress, setProgress] = useState<BuildProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const auth = useAuth();
  const { has, toggle, setMany, caught, status: syncStatus } = useCaught(
    option?.version ?? null,
    auth.user?.uid ?? null
  );

  useEffect(() => {
    getVersionOptions()
      .then(setOptions)
      .catch((e) => {
        setError(String(e));
        setStatus("error");
      });
  }, []);

  async function pick(opt: VersionOption) {
    setOption(opt);
    setStatus("building");
    setError(null);
    setProgress({ phase: "Iniciando", done: 0, total: 1 });
    try {
      const idx = await buildGameIndex(opt, setProgress);
      setIndex(idx);
      setSelectedKey(idx.locations[0]?.key ?? null);
      setStatus("ready");
    } catch (e) {
      setError(String(e));
      setStatus("error");
    }
  }

  function reset() {
    setOption(null);
    setIndex(null);
    setSelectedKey(null);
    setStatus("selecting");
  }

  const selected = useMemo(
    () => index?.locations.find((l) => l.key === selectedKey) ?? null,
    [index, selectedKey]
  );

  const selectedIdx = useMemo(
    () => index?.locations.findIndex((l) => l.key === selectedKey) ?? -1,
    [index, selectedKey]
  );

  const connections = useMemo<GameLocation[]>(() => {
    if (!index || !selected) return [];
    const byKey = new Map(index.locations.map((l) => [l.key, l]));
    return getConnections(index.regionNames, selected.name)
      .map((k) => byKey.get(k))
      .filter((l): l is GameLocation => Boolean(l));
  }, [index, selected]);

  const regionHasConnections = index
    ? hasConnectionData(index.regionNames)
    : false;

  const totalCaught = useMemo(() => {
    if (!index) return 0;
    return index.totalPokemonIds.filter((id) => caught.has(id)).length;
  }, [index, caught]);

  if (status === "selecting") {
    if (options.length === 0) {
      return <CenterMessage text="Carregando jogos..." spinner />;
    }
    return (
      <GameSelector
        options={options}
        onPick={pick}
        authSlot={<AuthBar auth={auth} sync={syncStatus} />}
      />
    );
  }

  if (status === "building") {
    const pct =
      progress && progress.total > 0
        ? Math.round((progress.done / progress.total) * 100)
        : 0;
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
        <div className="mb-6 h-16 w-16 animate-spin rounded-full border-4 border-slate-700 border-t-sky-400" />
        <h2 className="text-xl font-semibold text-white">
          Montando {option?.versionDisplay}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {progress?.phase}
          {progress && progress.total > 1
            ? ` (${progress.done}/${progress.total})`
            : ""}
        </p>
        <div className="mt-4 w-full">
          <ProgressBar value={pct} total={100} accent="#38bdf8" height={10} />
        </div>
        <p className="mt-4 text-xs text-slate-500">
          O primeiro carregamento mapeia toda a região e fica salvo no navegador.
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-lg font-semibold text-red-400">Algo deu errado</p>
        <p className="text-sm text-slate-400">{error}</p>
        <button
          onClick={reset}
          className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
        >
          Voltar
        </button>
      </div>
    );
  }

  if (!index) return null;

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-5">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={reset}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
          >
            ← Jogos
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">
              Route<span className="text-sky-400">Dex</span>
              <span className="ml-2 text-base font-medium text-slate-300">
                {index.versionDisplay}
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              {index.locations.length} locais ·{" "}
              {index.regionNames.map((r) => r).join(", ")}
            </p>
          </div>
        </div>

        <div className="flex min-w-[240px] flex-1 items-center justify-end gap-3">
          <div className="w-full max-w-xs">
            <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
              <span>Progresso total</span>
              <span className="tabular-nums">
                {totalCaught}/{index.totalPokemonIds.length}
              </span>
            </div>
            <ProgressBar
              value={totalCaught}
              total={index.totalPokemonIds.length}
              accent="#facc15"
              height={10}
            />
          </div>
          <button
            onClick={() => {
              if (
                option &&
                confirm("Recriar o índice deste jogo? (recarrega da API)")
              ) {
                clearCachedIndex(option.version);
                pick(option);
              }
            }}
            title="Recarregar dados da API"
            className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-sm text-slate-400 hover:bg-slate-800"
          >
            ⟳
          </button>
          <AuthBar auth={auth} sync={syncStatus} />
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="lg:h-[calc(100vh-7rem)] lg:sticky lg:top-5">
          <LocationNav
            locations={index.locations}
            selectedKey={selectedKey}
            has={has}
            onSelect={setSelectedKey}
          />
        </aside>

        <main className="min-w-0">
          {selected ? (
            <>
              <div className="mb-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {selected.displayName}
                    </h2>
                    <p className="text-sm text-slate-400">
                      {selected.pokemonIds.filter((id) => has(id)).length}/
                      {selected.pokemonIds.length} Pokémon capturados nesta área
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      disabled={selectedIdx <= 0}
                      onClick={() =>
                        setSelectedKey(index.locations[selectedIdx - 1].key)
                      }
                      title="Local anterior (lista)"
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 enabled:hover:bg-slate-800 disabled:opacity-40"
                    >
                      ←
                    </button>
                    <button
                      disabled={selectedIdx >= index.locations.length - 1}
                      onClick={() =>
                        setSelectedKey(index.locations[selectedIdx + 1].key)
                      }
                      title="Próximo local (lista)"
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 enabled:hover:bg-slate-800 disabled:opacity-40"
                    >
                      →
                    </button>
                  </div>
                </div>

                {connections.length > 0 ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Ir para
                    </span>
                    {connections.map((c) => {
                      const total = c.pokemonIds.length;
                      const done = c.pokemonIds.filter((id) => has(id)).length;
                      const complete = total > 0 && done === total;
                      return (
                        <button
                          key={c.key}
                          onClick={() => setSelectedKey(c.key)}
                          className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-sm text-slate-200 transition hover:border-sky-500/70 hover:bg-slate-800"
                        >
                          {complete && <span>🏆</span>}
                          <span>{c.displayName}</span>
                          <span
                            className={`rounded-full px-1.5 text-xs tabular-nums ${
                              complete
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-slate-700/70 text-slate-300"
                            }`}
                          >
                            {done}/{total}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : regionHasConnections ? (
                  <p className="mt-3 text-xs text-slate-500">
                    Sem conexões registradas para esta área (use ← → ou a lista).
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    Mapa de conexões ainda não disponível para esta região —
                    navegue pela lista ou com ← →.
                  </p>
                )}
              </div>
              <MethodTabs
                location={selected}
                has={has}
                toggle={toggle}
                setMany={setMany}
              />
            </>
          ) : (
            <p className="text-slate-400">Selecione um local na lista.</p>
          )}
        </main>
      </div>
    </div>
  );
}

function CenterMessage({ text, spinner }: { text: string; spinner?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      {spinner && (
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-sky-400" />
      )}
      <p className="text-slate-400">{text}</p>
    </div>
  );
}
