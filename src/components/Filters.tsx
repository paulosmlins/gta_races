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

/** Search + type tabs. Laid out as a single row for the top bar. */
export default function Filters({ query, onQuery, typeFilter, onTypeFilter, counts }: Props) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1.5">
        {TABS.map((t) => {
          const active = typeFilter === t.key;
          return (
            <button
              key={t.key}
              onClick={() => onTypeFilter(t.key)}
              className={
                "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors " +
                (active
                  ? "bg-brand-500 text-neutral-950"
                  : "bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200")
              }
            >
              {t.label}{" "}
              <span className={active ? "opacity-70" : "opacity-50"}>{counts[t.key]}</span>
            </button>
          );
        })}
      </div>

      <div className="relative w-[420px]">
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Pesquisar corrida pelo nome…"
          className="w-full rounded-lg border border-neutral-600 bg-neutral-800 px-3 py-2 text-sm
                     text-neutral-50 placeholder-neutral-300 outline-none
                     focus:border-brand-500 focus:ring-1 focus:ring-brand-500/50"
        />
        {query && (
          <button
            onClick={() => onQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-200"
            aria-label="Limpar busca"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
