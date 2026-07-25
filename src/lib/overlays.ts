import type L from "leaflet";
import roxwoodUrl from "../assets/roxwood.png";

/**
 * Extra map overlays (map expansions that are not part of the vanilla GTA V
 * atlas). The Leaflet map already works in raw in-game coordinates
 * (lat = Y, lng = X), so an overlay is just an image placed at a rectangle of
 * game coords — no extra CRS work needed.
 *
 * Sizing comes from the GTA V minimap grid: one tile is 4500x4500 in-game
 * units and the grid origin (top-left of the vanilla map) is at
 * X = -4140, Y = 8400 — the `vBitmapStartX/Y` values from minimap.ymt, as
 * used by the FiveM extra-map-tiles resources.
 */

/** One in-game minimap tile, in game units. */
export const TILE_SIZE = 4500;

/** Top-left corner of the vanilla minimap tile grid, in in-game coords. */
export const GRID_ORIGIN = { x: -4140, y: 8400 };

export interface Placement {
  /** Left edge, in in-game X. */
  x: number;
  /** Top edge, in in-game Y. */
  y: number;
  /** Width, in in-game units. Height is derived from the image aspect ratio. */
  w: number;
}

export interface Overlay {
  id: string;
  name: string;
  url: string;
  /** Natural pixel size of the image, used to keep the aspect ratio. */
  imageWidth: number;
  imageHeight: number;
  placement: Placement;
  credit: string;
}

/**
 * Roxwood, in the vanilla atlas palette. Stitched from the two tiles inside
 * the community `roxwood.ytd` (github.com/4bggb4/Roxwood-minimap), which the
 * resource config places on the grid at `minimap_0_0` = (0, 0) and
 * `minimap_0_1` = (0, +1) — i.e. full-scale, no guesswork.
 *
 * The placement below is that grid geometry cropped to the painted area, so it
 * lines up with the base map by construction. Pixels are untouched: no
 * recolouring, no retouching. The tiles already carry transparent water, so no
 * rectangle of ocean shows up over the base map.
 */
export const ROXWOOD: Overlay = {
  id: "roxwood",
  name: "Roxwood",
  url: roxwoodUrl,
  imageWidth: 1644,
  imageHeight: 1576,
  placement: { x: -2329.5, y: 8528.9, w: 2408.2 },
  credit: "4bggb4/Roxwood-minimap",
};

export const OVERLAYS: Overlay[] = [ROXWOOD];

/** Placement -> Leaflet bounds ([[south, west], [north, east]]). */
export function overlayBounds(o: Overlay): L.LatLngBoundsLiteral {
  const h = (o.placement.w * o.imageHeight) / o.imageWidth;
  return [
    [o.placement.y - h, o.placement.x],
    [o.placement.y, o.placement.x + o.placement.w],
  ];
}
