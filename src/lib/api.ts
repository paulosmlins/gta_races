import type { Race } from "./types";
import { rawToMap } from "./gta";
import { BLOB, MASK } from "virtual:races-blob";

/**
 * Race data is baked into the bundle as a masked blob (see the `inline-races`
 * plugin in vite.config.ts). Nothing is fetched at runtime: no request hits the
 * network panel and no payload is echoed to the console.
 */

export interface LoadResult {
  races: Race[];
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
      // Re-scale raw coords into the map's coordinate frame (same transform
      // the official map applies).
      checkpoints: Array.isArray(r.checkpoints)
        ? r.checkpoints.map((c: { x: number; y: number }) => rawToMap(c.x, c.y))
        : [],
    }));
}

/** base64 -> unmask -> gunzip -> JSON. */
async function unpack(): Promise<unknown> {
  const bin = atob(BLOB);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i) ^ MASK[i % MASK.length];
  }

  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return JSON.parse(await new Response(stream).text());
}

let cache: Promise<LoadResult> | null = null;

export function loadRaces(): Promise<LoadResult> {
  cache ??= unpack().then((data) => ({ races: normalize(data) }));
  return cache;
}
