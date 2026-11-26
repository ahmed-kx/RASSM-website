import localFont from "next/font/local";

// Kept apart from lib/fonts.ts on purpose: Next.js preloads the fonts of every module a page
// imports. Only HandQuote imports this one (and sets its variable), so the handwritten font is
// preloaded on the pages that show a side quote, never on the product pages, where it would
// only compete with the product photo on mobile.

/** Handwritten marker: side quotes only ("Certaines choses vivent mieux dans l'art."). */
export const handFont = localFont({
  src: "../fonts/covered-by-your-grace-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-covered",
  display: "swap",
});
