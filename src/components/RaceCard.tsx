import type { Race } from "../lib/types";

interface Props {
  race: Race;
  onClose: () => void;
}

/**
 * Route length in metres. Map coords share the in-game grid (see gta.ts), so
 * plain euclidean distance between consecutive checkpoints is already metres.
 * Lap races close the loop back to checkpoint 1.
 */
function routeLength(race: Race): number {
  const cps = race.checkpoints;
  if (cps.length < 2) return 0;
  const path = race.type === "laps" ? [...cps, cps[0]] : cps;
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  }
  return total;
}

/** Split value from unit so the unit can render smaller and never wrap. */
function distanceParts(m: number): { value: string; unit: string } {
  return m >= 1000
    ? { value: (m / 1000).toFixed(1), unit: "km" }
    : { value: String(Math.round(m)), unit: "m" };
}

function Stat({
  value,
  unit,
  label,
}: {
  value: React.ReactNode;
  unit?: string;
  label: string;
}) {
  return (
    <div className="flex-1 px-1 text-center">
      <div className="whitespace-nowrap text-[26px] font-bold leading-none tabular-nums text-neutral-50">
        {value}
        {unit && <span className="ml-0.5 text-sm font-semibold text-neutral-400">{unit}</span>}
      </div>
      <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
        {label}
      </div>
    </div>
  );
}

export default function RaceCard({ race, onClose }: Props) {
  const isLaps = race.type === "laps";
  const perLap = routeLength(race);
  const total = distanceParts(isLaps ? perLap * race.laps : perLap);
  const lap = distanceParts(perLap);
  const start = race.checkpoints[0];

  return (
    <div
      className="absolute right-4 top-4 z-[1000] w-[320px] overflow-hidden rounded-2xl border
                 border-neutral-700/80 bg-neutral-900/95 shadow-2xl backdrop-blur"
    >
      {/* Header: name + type badge, close button pinned right */}
      <div className="flex items-start gap-3 px-4 pb-3 pt-3.5">
        <div className="min-w-0 flex-1">
          <h2
            className="truncate text-lg font-bold leading-tight text-neutral-50"
            title={race.name}
          >
            {race.name}
          </h2>
          <span
            className={
              "mt-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest " +
              (isLaps ? "bg-emerald-500/15 text-emerald-400" : "bg-sky-500/15 text-sky-400")
            }
          >
            {isLaps ? "Lap" : "Sprint"}
          </span>
        </div>

        <button
          onClick={onClose}
          title="Fechar (Esc)"
          aria-label="Fechar detalhes da corrida"
          className="-mr-1 -mt-0.5 shrink-0 rounded-lg p-1.5 text-neutral-500 transition-colors
                     hover:bg-red-500/15 hover:text-red-400"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Primary stats, split by hairline dividers */}
      <div className="mx-4 flex items-start divide-x divide-neutral-800 rounded-xl bg-neutral-800/40 py-3">
        <Stat value={race.checkpoints.length} label="Checkpoints" />
        {isLaps && <Stat value={race.laps} label={race.laps === 1 ? "Volta" : "Voltas"} />}
        <Stat
          value={total.value}
          unit={total.unit}
          label={isLaps && race.laps > 1 ? "Total" : "Distância"}
        />
      </div>

      {/* Secondary details */}
      <div className="mt-3 flex flex-col gap-1.5 border-t border-neutral-800 px-4 py-2.5">
        {isLaps && race.laps > 1 && (
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs text-neutral-500">Por volta</span>
            <span className="text-xs font-medium tabular-nums text-neutral-300">
              {lap.value} {lap.unit}
            </span>
          </div>
        )}
        {start && (
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs text-neutral-500">Largada</span>
            <span className="text-xs font-medium tabular-nums text-neutral-300">
              {start.x.toFixed(0)}, {start.y.toFixed(0)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
