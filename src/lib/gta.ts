import L from "leaflet";
import mapImageUrl from "../assets/mapa.webp";

/**
 * GTA V / Cidade Alta map calibration.
 *
 * Reverse-engineered 1:1 from the official interceptor.cidadealta.gg map
 * (their /gta-map.html iframe). The base map is a single 8192x8192 image
 * (mapa.webp) shown with L.imageOverlay over a CRS.Simple-derived CRS.
 *
 * Two coordinate spaces are involved:
 *   1. RAW API coords (what /api/public/races returns).
 *   2. MAP coords — the API coords re-scaled into the map's own frame.
 * The official site applies this transform to every checkpoint:
 *     mapX = rawX / (40/23) - 2847.3691
 *     mapY = rawY / (40/23) + 1563.2847
 * Then the map plots latLng = [mapY, mapX] under the custom transformation.
 */

// Map-space -> pixel transformation constants (verbatim from the original).
const SX = 0.02072;
const CX = 117.3;
const SY = 0.0205;
const CY = 172.8;

// RAW API -> MAP coord transform (verbatim from the original /corridas bundle).
const RAW_DIVISOR = 40 / 23; // 1.7391304347826086
const RAW_OFFSET_X = -2847.3691;
const RAW_OFFSET_Y = 1563.2847;

/** Custom CRS matching the original map exactly. */
export const GTA_CRS = L.extend({}, L.CRS.Simple, {
  transformation: new L.Transformation(SX, CX, -SY, CY),
  infinite: true,
}) as L.CRS;

/** Full-image bounds in map coords, same formula as the original. */
export const MAP_BOUNDS: L.LatLngBoundsLiteral = [
  [(0 - CY) / -SY, (0 - CX) / SX],
  [(256 - CY) / -SY, (256 - CX) / SX],
];

export const MAP_IMAGE_URL = mapImageUrl;

export const GTA = {
  minZoom: 1,
  maxZoom: 8,
  initialZoom: 3,
} as const;

/** Convert a RAW API checkpoint into MAP coords (what the map plots). */
export function rawToMap(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.round((x / RAW_DIVISOR + RAW_OFFSET_X) * 1e3) / 1e3,
    y: Math.round((y / RAW_DIVISOR + RAW_OFFSET_Y) * 1e3) / 1e3,
  };
}

/** Map coords -> Leaflet latLng. The map plots lat = y, lng = x. */
export function mapToLatLng(x: number, y: number): L.LatLngExpression {
  return [y, x];
}

/** Leaflet latLng -> RAW API coords (inverse, for the click/coord readout). */
export function latLngToRaw(lat: number, lng: number): { x: number; y: number } {
  return {
    x: (lng - RAW_OFFSET_X) * RAW_DIVISOR,
    y: (lat - RAW_OFFSET_Y) * RAW_DIVISOR,
  };
}

/**
 * Leaflet latLng -> in-game GTA V coords shown in the corner readout.
 * Verbatim from the original map: lat = Y, lng = X (the map's own frame already
 * matches the game's coordinate grid).
 */
export function latLngToGta(lat: number, lng: number): { x: number; y: number } {
  return {
    x: Math.round(lng * 100) / 100,
    y: Math.round(lat * 100) / 100,
  };
}
