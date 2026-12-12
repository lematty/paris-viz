import { Bodoni_Moda, Jost } from "next/font/google";

const didone = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-didone",
});

const sans = Jost({ subsets: ["latin"], variable: "--font-vitrine-sans" });

/** Class names that define the site's font variables, set on <body>;
 * self-hosted by next/font. */
export const VITRINE_FONTS = `${didone.variable} ${sans.variable}`;
