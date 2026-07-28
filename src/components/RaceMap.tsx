import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import type { Race } from "../lib/types";
import { GTA, GTA_CRS, MAP_BOUNDS, MAP_IMAGE_URL, mapToLatLng, latLngToGta } from "../lib/gta";
import { OVERLAYS, overlayBounds } from "../lib/overlays";
import RaceCard from "./RaceCard";

interface Props {
  race: Race | null;
  races: Race[];
  /** Race hovered in the sidebar — its start blip gets highlighted. */
  hoveredId: string | null;
  onSelect: (race: Race) => void;
  onClear: () => void;
}

// Flag icon for race-start blips (verbatim from the original map:
// navy outline, no fill).
const FLAG_SVG =
  '<svg class="flag-icon" xmlns="http://www.w3.org/2000/svg" width="28" height="28" ' +
  'viewBox="0 0 24 24" fill="none" stroke="#1e3a5f" stroke-width="2" ' +
  'stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/>' +
  '<line x1="4" y1="22" x2="4" y2="15"/></svg>';

const ROUTE_COLOR = "#1e3a5f"; // navy, same as the original

// Distance (in map units) within which a map click grabs nearby race starts.
const CLICK_RADIUS = 25;

// Everything the map frames: the vanilla atlas plus every expansion overlay.
const VIEW_BOUNDS = OVERLAYS.reduce(
  (b, o) => b.extend(L.latLngBounds(overlayBounds(o))),
  L.latLngBounds(MAP_BOUNDS),
);

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export default function RaceMap({ race, races, hoveredId, onSelect, onClear }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const startsRef = useRef<L.LayerGroup | null>(null);
  // Start blips by race id, so sidebar hover can highlight one directly.
  const blipsRef = useRef(new Map<string, L.Marker>());
  // View to restore when the selection is cleared.
  const savedViewRef = useRef<{ center: L.LatLng; zoom: number } | null>(null);
  const prevRaceRef = useRef<Race | null>(null);
  // Keep latest props without re-running the init effect.
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const racesRef = useRef(races);
  racesRef.current = races;

  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1800);
  };

  // Init map once — mirrors the official map setup.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      crs: GTA_CRS,
      minZoom: GTA.minZoom,
      maxZoom: GTA.maxZoom,
      preferCanvas: true,
      center: [0, 0],
      zoom: GTA.initialZoom,
      zoomControl: true,
      attributionControl: false,
      zoomSnap: 1,
      zoomDelta: 1,
      wheelPxPerZoomLevel: 80,
    });

    const img = L.imageOverlay(MAP_IMAGE_URL, MAP_BOUNDS, { opacity: 1, interactive: false });
    img.on("load", () => setLoaded(true));
    img.on("error", () => setLoaded(true));
    img.addTo(map);

    // Map expansions (Roxwood): always on, drawn over the vanilla atlas. Their
    // water is transparent, so only the added landmass shows.
    for (const o of OVERLAYS) {
      L.imageOverlay(o.url, overlayBounds(o), { opacity: 1, interactive: false }).addTo(map);
    }

    map.fitBounds(VIEW_BOUNDS);

    // Live X/Y readout — matches the in-game GTA V coordinates.
    map.on("mousemove", (e) => setCoords(latLngToGta(e.latlng.lat, e.latlng.lng)));
    map.on("mouseout", () => setCoords(null));

    // Left click on the map: select the nearest race start (within CLICK_RADIUS).
    map.on("click", (e) => {
      const g = latLngToGta(e.latlng.lat, e.latlng.lng);
      const near = racesRef.current
        .map((r) => ({ r, d: r.checkpoints[0] ? dist(g, r.checkpoints[0]) : Infinity }))
        .filter((x) => x.d <= CLICK_RADIUS)
        .sort((a, b) => a.d - b.d);
      if (near.length > 0) onSelectRef.current(near[0].r);
    });

    // Right click: copy the in-game coordinate under the cursor to clipboard.
    map.on("contextmenu", (e) => {
      L.DomEvent.preventDefault(e.originalEvent);
      const g = latLngToGta(e.latlng.lat, e.latlng.lng);
      const text = `${g.x}, ${g.y}`;
      const ok = () => flash(`Copiado: ${text}`);
      const fail = () => flash(`X: ${g.x}  Y: ${g.y}`);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(ok).catch(fail);
      } else {
        // Fallback for non-secure contexts.
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          ok();
        } catch {
          fail();
        }
        document.body.removeChild(ta);
      }
    });

    layerRef.current = L.layerGroup().addTo(map);
    startsRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw start blips (flags) for every filtered race when none is selected.
  useEffect(() => {
    const map = mapRef.current;
    const starts = startsRef.current;
    if (!map || !starts) return;

    starts.clearLayers();
    blipsRef.current.clear();
    if (race) return; // a race is selected -> show its route instead

    const flagIcon = L.divIcon({
      className: "flag-blip",
      html: FLAG_SVG,
      iconSize: [28, 28],
      iconAnchor: [4, 28],
    });

    races.forEach((r) => {
      const start = r.checkpoints[0];
      if (!start) return;
      const lapsText = r.type === "laps" ? `${r.laps} ${r.laps === 1 ? "volta" : "voltas"}` : "";
      const tooltip =
        `<div class="race-name">${r.name}</div>` +
        `<div class="race-info">` +
        `<span class="race-type">${r.type === "sprint" ? "sprint" : "laps"}</span>` +
        (lapsText ? `<span>${lapsText}</span>` : "") +
        `<span>${r.checkpoints.length} CPs</span>` +
        `</div>`;

      const marker = L.marker(mapToLatLng(start.x, start.y), { icon: flagIcon })
        .bindTooltip(tooltip, {
          className: "race-tooltip",
          direction: "top",
          offset: [10, -20],
          opacity: 1,
        })
        .on("click", (e) => {
          L.DomEvent.stop(e);
          onSelectRef.current(r);
        })
        .addTo(starts);

      blipsRef.current.set(r.id, marker);
    });
  }, [race, races]);

  // Highlight the blip of the race hovered in the sidebar.
  useEffect(() => {
    if (!hoveredId) return;
    const el = blipsRef.current.get(hoveredId)?.getElement();
    if (!el) return;
    el.classList.add("is-highlighted");
    return () => el.classList.remove("is-highlighted");
  }, [hoveredId, races, race]);

  // Draw the selected race (route line + numbered checkpoints).
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const hadRace = prevRaceRef.current !== null;
    prevRaceRef.current = race;

    if (!race || race.checkpoints.length === 0) {
      // Selection cleared: put the map back where it was before we zoomed in.
      if (hadRace && savedViewRef.current) {
        map.setView(savedViewRef.current.center, savedViewRef.current.zoom);
        savedViewRef.current = null;
      }
      return;
    }

    // Remember the pre-selection view once, so nested selections don't stack.
    if (!hadRace) {
      savedViewRef.current = { center: map.getCenter(), zoom: map.getZoom() };
    }

    const isLaps = race.type === "laps";
    const latlngs = race.checkpoints.map((c) => mapToLatLng(c.x, c.y) as [number, number]);
    const polyLatlngs = isLaps ? [...latlngs, latlngs[0]] : latlngs;

    L.polyline(polyLatlngs, {
      color: ROUTE_COLOR,
      weight: 3,
      opacity: 0.9,
      dashArray: "8,6",
    }).addTo(layer);

    race.checkpoints.forEach((cp, i) => {
      const isFirst = i === 0;
      const isLast = i === race.checkpoints.length - 1;
      const color = isFirst ? "#22c55e" : isLast && !isLaps ? "#ef4444" : ROUTE_COLOR;
      const icon = L.divIcon({
        className: "",
        html: `<div class="cp-icon" style="background:${color};">${i + 1}</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker(mapToLatLng(cp.x, cp.y), { icon, interactive: false }).addTo(layer);
    });

    map.fitBounds(L.latLngBounds(latlngs), { padding: [30, 30] });
  }, [race]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />

      {/* Loading spinner overlay (matches the original) */}
      {!loaded && (
        <div className="absolute inset-0 z-[2000] flex items-center justify-center bg-[#0fa8d2]">
          <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-white/10 border-t-white/60" />
        </div>
      )}

      {/* Selected race details + close button (back to all races) */}
      {race && <RaceCard race={race} onClose={onClear} />}

      {/* Live in-game coordinate readout */}
      <div className="pointer-events-none absolute bottom-2 left-2 z-[1000] rounded-md bg-black/75 px-3 py-1.5 font-mono text-xs text-white tabular-nums">
        X: {(coords?.x ?? 0).toFixed(1)} &nbsp;&nbsp; Y: {(coords?.y ?? 0).toFixed(1)}
      </div>

      {/* Right-click-to-copy hint + toast */}
      <div className="pointer-events-none absolute bottom-2 right-2 z-[1000] rounded-md bg-black/75 px-3 py-1.5 font-mono text-[11px] text-white/60">
        Botão direito = copiar coordenada
      </div>
      {toast && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-[1500] -translate-x-1/2 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {!race && loaded && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="rounded-lg bg-neutral-900/80 px-4 py-2 text-sm text-neutral-400 backdrop-blur">
            Clique numa bandeira ou numa corrida na lista
          </p>
        </div>
      )}
    </div>
  );
}
