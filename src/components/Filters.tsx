import type { RaceType } from "../lib/types";

export type TypeFilter = "all" | RaceType;

interface Props {
  query: string;
  onQuery: (v: string) => void;
  typeFilter: TypeFilter;
  onTypeFilter: (v: TypeFilter) => void;
  counts: { all: number; laps: number; sprint: number };
}

const TABS: { key: TypeFilter; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "laps", label: "Lap" },
  { key: "sprint", label: "Sprint" },
];

export default function Filters({ query, onQuery, typeFilter, onTypeFilter, counts }: Props) {
  return (
    <div className="flex flex-col gap-3 border-b border-neutral-800 p-4">
      <div className="relative">
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Pesquisar corrida pelo nome…"
          className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm
                     text-neutral-100 placeholder-neutral-500 outline-none
                     focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/40"
        />
        {query && (
          <button
            onClick={() => onQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-200"
            aria-label="Limpar"
          >
            ×
          </button>
        )}
      </div>

      <div className="flex gap-1.5">
        {TABS.map((t) => {
          const active = typeFilter === t.key;
          return (
            <button
              key={t.key}
              onClick={() => onTypeFilter(t.key)}
              className={
                "flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors " +
                (active
                  ? "bg-amber-500 text-neutral-950"
                  : "bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200")
              }
            >
              {t.label}{" "}
              <span className={active ? "opacity-70" : "opacity-50"}>{counts[t.key]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
