import { WebMercatorViewport, type Deck } from "@deck.gl/core";
import type { Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  BASEMAP_STYLE,
  MAPLIBRE_WORKER_URL,
  blankMissingImages,
} from "@/lib/basemap";

type Camera = {
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
};

/**
 * Lay a non-interactive MapLibre basemap under a Deck's canvas, following
 * Deck's camera on every render. Returns the teardown.
 */
export function attachBasemap(deck: Deck): () => void {
  const parent = deck.props.parent;
  if (!parent) return () => {};
  const container = document.createElement("div");
  container.style.cssText = "position: absolute; inset: 0";
  parent.prepend(container);

  let map: MapLibreMap | null = null;
  let camera: Camera | null = null;
  let removed = false;

  const follow = () => {
    const viewport = deck.getViewports()[0];
    if (!(viewport instanceof WebMercatorViewport)) return;
    const { longitude, latitude, zoom, bearing, pitch } = viewport;
    if (
      camera &&
      camera.center[0] === longitude &&
      camera.center[1] === latitude &&
      camera.zoom === zoom &&
      camera.bearing === bearing &&
      camera.pitch === pitch
    )
      return;
    camera = { center: [longitude, latitude], zoom, bearing, pitch };
    map?.jumpTo(camera).redraw();
  };
  const onBeforeRender = deck.props.onBeforeRender;
  deck.setProps({
    onBeforeRender: (context) => {
      follow();
      onBeforeRender?.(context);
    },
  });

  import("maplibre-gl").then(({ Map, setWorkerUrl }) => {
    if (removed) return;
    setWorkerUrl(MAPLIBRE_WORKER_URL);
    map = new Map({
      container,
      style: BASEMAP_STYLE,
      interactive: false,
      maxPitch: 85,
      ...camera,
    });
    blankMissingImages(map);
  });

  return () => {
    removed = true;
    map?.remove();
    container.remove();
  };
}

export const DECK_TOOLTIP_STYLE = {
  background: "#101828",
  color: "#e6e8ee",
  fontSize: "12px",
  borderRadius: "6px",
  padding: "4px 8px",
};
