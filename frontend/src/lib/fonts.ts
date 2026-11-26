import localFont from "next/font/local";

// The fonts are self-hosted (src/fonts/, Latin subset, from Fontsource 5.3.0, SIL Open Font
// License: see the LICENSE-*.txt files there), so a build never depends on Google Fonts being
// reachable, and visitors never call Google. Next.js serves them from the site with a
// size-adjusted fallback while they load.
//
// Preloading: Next.js preloads every file of a localFont call (`preload` is per call), and the
// root layout puts these on every page. Preloaded fonts are downloaded before the product photo
// on mobile (the LCP of the pages our ads land on), so each family is split in two calls that
// share one font-family name (the `font-family` declaration):
// - the faces every page shows on its first screen, preloaded: Cormorant 500 (titles) and 600
//   (logo), Spectral 400 (text) and 600 (labels);
// - every other face, not preloaded: the browser downloads one only when a text uses it.
// The family stays whole, so weights and styles match exactly as with a single call. Before
// adding a face to a preloaded call, check it is on the first screen of the product pages.
// Fonts of a few pages live in their own module: lib/fonts-hand.ts (HandQuote) and
// lib/fonts-auth.ts (admin login).

/** High-contrast display serif: logo and headings. */
export const displayFont = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  declarations: [{ prop: "font-family", value: "displayFont" }],
  variable: "--font-cormorant",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

/** The other Cormorant faces, same family as displayFont, loaded only when a text uses them. */
export const displayFontOnDemand = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  declarations: [{ prop: "font-family", value: "displayFont" }],
  // Only so the root layout can reference it (its @font-face rules must be on every page).
  variable: "--font-cormorant-on-demand",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

/** Clean text serif: body copy and uppercase tracked labels. */
export const bodyFont = localFont({
  src: [
    { path: "../fonts/spectral-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/spectral-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  declarations: [{ prop: "font-family", value: "bodyFont" }],
  variable: "--font-spectral",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

/** The other Spectral faces, same family as bodyFont, loaded only when a text uses them. */
export const bodyFontOnDemand = localFont({
  src: [
    { path: "../fonts/spectral-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/spectral-latin-300-italic.woff2", weight: "300", style: "italic" },
    { path: "../fonts/spectral-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/spectral-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/spectral-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "../fonts/spectral-latin-600-italic.woff2", weight: "600", style: "italic" },
  ],
  declarations: [{ prop: "font-family", value: "bodyFont" }],
  variable: "--font-spectral-on-demand",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
