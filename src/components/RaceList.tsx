import type { Race } from "../lib/types";

interface Props {
  races: Race[];
  selectedId: string | null;
  onSelect: (race: Race) => void;
}

function TypeBadge({ type }: { type: Race["type"] }) {
  const isSprint = type === "sprint";
  return (
    <span
      className={
        "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide " +
        (isSprint ? "bg-sky-500/15 text-sky-400" : "bg-emerald-500/15 text-emerald-400")
      }
    >
      {isSprint ? "Sprint" : "Lap"}
    </span>
  );
}

export default function RaceList({ races, selectedId, onSelect }: Props) {
  if (races.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-neutral-500">
        Nenhuma corrida encontrada.
      </div>
    );
  }

  return (
    <ul className="race-scroll flex-1 overflow-y-auto">
      {races.map((race) => {
        const selected = race.id === selectedId;
        return (
          <li key={race.id}>
            <button
              onClick={() => onSelect(race)}
              className={
                "flex w-full flex-col gap-1 border-b border-neutral-900 px-4 py-3 text-left transition-colors " +
                (selected ? "bg-amber-500/10" : "hover:bg-neutral-900")
              }
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={
                    "truncate text-sm font-medium " +
                    (selected ? "text-amber-400" : "text-neutral-100")
                  }
                >
                  {race.name}
                </span>
                <TypeBadge type={race.type} />
              </div>
              <div className="flex gap-3 text-[11px] text-neutral-500">
                <span>{race.checkpoints.length} checkpoints</span>
                {race.type === "laps" && <span>{race.laps} voltas</span>}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
