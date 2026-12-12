import BrandMark from "@/components/BrandMark";
import type { Lang } from "@/lib/lang";
import { SITE } from "@/lib/siteStrings";
import { MAPS, type VizKey } from "@/lib/vizCatalog";

/** The site link at the top of every map panel. */
export function HomeLink() {
  return (
    <a className="home-link" href="/">
      <BrandMark size={18} />
      Paris Viz
    </a>
  );
}

/** A map panel's heading: catalog number and theme, then the map name and
 * its tagline, "Horizon - how far can you get?" split at the " - ". */
export function PanelTitle({
  viz,
  title,
  lang,
}: {
  viz?: VizKey;
  title: string;
  lang: Lang;
}) {
  const entry = MAPS.find((map) => map.key === viz);
  const cut = title.indexOf(" - ");
  const name = cut === -1 ? title : title.slice(0, cut);
  const tagline = cut === -1 ? "" : title.slice(cut + 3);
  return (
    <>
      {entry && (
        <p className="viz-meta sheet-hide">
          {SITE[lang].numberAbbr} {entry.number} · {entry.theme.label}
        </p>
      )}
      <h1 className="viz-title">
        <span className="viz-name">{name}</span>
        {tagline && (
          <>
            <span className="visually-hidden"> - </span>
            <span className="viz-tagline sheet-hide">{tagline}</span>
          </>
        )}
      </h1>
    </>
  );
}

export function PlayPauseIcon({ playing }: { playing: boolean }) {
  return (
    <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
      {playing ? (
        <>
          <rect x="1" y="1" width="3" height="12" fill="currentColor" />
          <rect x="8" y="1" width="3" height="12" fill="currentColor" />
        </>
      ) : (
        <path d="M2 1 L11 7 L2 13 Z" fill="currentColor" />
      )}
    </svg>
  );
}

/** The chevron of the mobile sheet toggle: down to fold, up to unfold. */
export function SheetChevron({ open }: { open: boolean }) {
  return (
    <svg width="14" height="8" viewBox="0 0 14 8" aria-hidden="true">
      <path
        d={open ? "M1 1 L7 7 L13 1" : "M1 7 L7 1 L13 7"}
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}
