import localFont from "next/font/local";

// Kept apart from lib/fonts.ts on purpose: Next.js preloads every font of a module imported by a
// page's layouts, so this one would otherwise be preloaded on every public page (and compete
// with the product photo on mobile). Only AuthShell imports it.

/**
 * Light geometric sans: only the admin login pages (design/admin-login.png: subline, inputs,
 * small links and labels). Applied by AuthShell, so the public site never loads it.
 */
export const authSansFont = localFont({
  src: [
    { path: "../fonts/montserrat-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/montserrat-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/montserrat-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-montserrat",
  display: "swap",
  adjustFontFallback: "Arial",
});
