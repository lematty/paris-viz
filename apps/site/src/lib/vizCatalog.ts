/** The atlas catalog: every visualization with its theme, in display order.
 * Single source of truth for the landing-page sections and the cross-links
 * under each visualization panel (VizLinks). Titles and descriptions stay
 * in siteStrings; labels here are the route names, identical in both
 * languages. Thumbnails live at /thumbs/<key>.webp (800x500) and
 * /thumbs/<key>@2x.webp (1600x1000). */

export const THEMES = [
  {
    key: "mouvement",
    label: "Mouvement",
    vizzes: [
      { key: "flux", href: "/flux", label: "Flux" },
      { key: "horizon", href: "/horizon", label: "Horizon" },
      { key: "relief", href: "/relief", label: "Relief" },
      { key: "noctilien", href: "/noctilien", label: "Noctilien" },
    ],
  },
  {
    key: "matiere",
    label: "Matière",
    vizzes: [
      { key: "vertige", href: "/vertige", label: "Vertige" },
      { key: "strates", href: "/strates", label: "Strates" },
      { key: "mirage", href: "/mirage", label: "Mirage" },
    ],
  },
  {
    key: "elements",
    label: "Éléments",
    vizzes: [
      { key: "air", href: "/air", label: "Respire" },
      { key: "crue", href: "/crue", label: "Crue" },
      { key: "canicule", href: "/canicule", label: "Canicule" },
    ],
  },
  {
    key: "societe",
    label: "Société",
    vizzes: [{ key: "logis", href: "/logis", label: "Logis" }],
  },
] as const;

export type ThemeKey = (typeof THEMES)[number]["key"];
export type VizKey = (typeof THEMES)[number]["vizzes"][number]["key"];

/** Every visualization in display order with its theme and the two-digit
 * number the landing index and the about page show for it. */
export const MAPS = THEMES.flatMap((theme) =>
  theme.vizzes.map((viz) => ({ ...viz, theme })),
).map((viz, i) => ({ ...viz, number: String(i + 1).padStart(2, "0") }));

export const thumbSrcSet = (key: VizKey) =>
  `/thumbs/${key}.webp 800w, /thumbs/${key}@2x.webp 1600w`;
