import { useEffect, useMemo, useState } from "react";
import type { Race } from "./lib/types";
import { loadRaces } from "./lib/api";
import Filters, { type TypeFilter } from "./components/Filters";
import RaceList from "./components/RaceList";
import RaceMap from "./components/RaceMap";

export default function App() {
  const [races, setRaces] = useState<Race[]>([]);
  const [source, setSource] = useState<"live" | "backup" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [selected, setSelected] = useState<Race | null>(null);

  useEffect(() => {
    loadRaces()
      .then(({ races, source }) => {
        setRaces(races);
        setSource(source);
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  // Esc clears the selected race and returns to the all-races view.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(
    () => ({
      all: races.length,
      laps: races.filter((r) => r.type === "laps").length,
      sprint: races.filter((r) => r.type === "sprint").length,
    }),
    [races],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return races
      .filter((r) => typeFilter === "all" || r.type === typeFilter)
      .filter((r) => q === "" || r.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [races, query, typeFilter]);

  return (
    <div className="flex h-screen flex-col bg-neutral-950">
      <header className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <div className="flex items-baseline gap-2">
          <h1 className="text-lg font-bold tracking-tight text-brand-400">GTA V</h1>
          <span className="text-sm text-neutral-400">Corridas</span>
        </div>
        {source && (
          <span
            className={
              "rounded-full px-2.5 py-1 text-[11px] font-medium " +
              (source === "live"
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-brand-500/15 text-brand-400")
            }
          >
            {source === "live" ? "● API ao vivo" : "● Backup local"}
          </span>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside className="flex w-[420px] shrink-0 flex-col border-r border-neutral-800 bg-neutral-950">
          <Filters
            query={query}
            onQuery={setQuery}
            typeFilter={typeFilter}
            onTypeFilter={setTypeFilter}
            counts={counts}
          />
          {loading ? (
            <div className="p-6 text-center text-sm text-neutral-500">Carregando…</div>
          ) : error ? (
            <div className="p-6 text-center text-sm text-red-400">{error}</div>
          ) : (
            <RaceList
              races={filtered}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
            />
          )}
          <div className="flex items-center justify-between gap-2 border-t border-neutral-900 px-4 py-2 text-[11px] text-neutral-600">
            <span>
              {filtered.length} de {races.length} corridas
            </span>
            {selected && (
              <button
                onClick={() => setSelected(null)}
                className="rounded px-1.5 py-0.5 font-medium text-brand-400 transition-colors hover:bg-brand-500/10 hover:text-brand-300"
              >
                Limpar seleção
              </button>
            )}
          </div>
        </aside>

        {/* Map */}
        <main className="min-w-0 flex-1">
          <RaceMap
            race={selected}
            races={filtered}
            onSelect={setSelected}
            onClear={() => setSelected(null)}
          />
        </main>
      </div>
    </div>
  );
}
