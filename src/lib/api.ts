import type { Race } from "./types";
import { rawToMap } from "./gta";

/**
 * Load races with graceful fallback:
 *   1. dev:  hit the Vite proxy at /api/races (dodges browser CORS)
 *   2. prod: try the live API directly
 *   3. fail: fall back to the bundled backup snapshot at /races.json
 */
const LIVE = import.meta.env.DEV
  ? "/api/races"
  : "https://interceptor.cidadealta.gg/api/public/races";

const BACKUP = "/races.json";

export interface LoadResult {
  races: Race[];
  source: "live" | "backup";
}

function normalize(raw: unknown): Race[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is Race => !!r && typeof r === "object" && "checkpoints" in r)
    .map((r) => ({
      id: String(r.id ?? crypto.randomUUID()),
      name: String(r.name ?? "Sem nome"),
      type: r.type === "sprint" ? "sprint" : "laps",
      laps: Number(r.laps ?? 1),
      active: Boolean(r.active),
      // Re-scale raw API coords into the map's coordinate frame (same
      // transform the official Cidade Alta map applies).
      checkpoints: Array.isArray(r.checkpoints)
        ? r.checkpoints.map((c: { x: number; y: number }) => rawToMap(c.x, c.y))
        : [],
    }));
}

export async function loadRaces(): Promise<LoadResult> {
  try {
    const res = await fetch(LIVE, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const races = normalize(await res.json());
    if (races.length === 0) throw new Error("empty payload");
    return { races, source: "live" };
  } catch (err) {
    console.warn("[api] live fetch failed, using backup:", err);
    const res = await fetch(BACKUP);
    return { races: normalize(await res.json()), source: "backup" };
  }
}
