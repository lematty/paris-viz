import type { Map as MapLibreMap } from "maplibre-gl";

/** OpenFreeMap's dark vector style, drawn by MapLibre under every map. */
export const BASEMAP_STYLE = "https://tiles.openfreemap.org/styles/dark";

/** MapLibre's tile worker, emitted with the site's own assets. */
export const MAPLIBRE_WORKER_URL = new URL(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url,
).href;

/** Stands a transparent pixel in for any image the style names but its sprite lacks. */
export function blankMissingImages(map: MapLibreMap) {
  map.setMissingStyleImageResolver((id) => {
    map.addImage(id, { width: 1, height: 1, data: new Uint8Array(4) });
  });
}
