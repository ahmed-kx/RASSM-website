// Declarative animation markers of the public site. Components only add these data attributes
// (server components stay server components); the motion runtime (runtime.ts), loaded lazily
// by <SiteMotion />, finds them and animates the elements when they scroll into view.
//
// Without JavaScript, with reduced motion, or before the runtime loads, nothing is hidden:
// the runtime only prepares elements that are still below the fold.

/**
 * - `lines`: a title or label revealed line by line (SplitText).
 * - `reveal`: a block of text fading up.
 * - `fade`: a large block fading in with a tiny lift (the footer).
 * - `photo`: a photo frame fading in while its photo settles.
 * - `quote`: a handwritten quote turning into place, its underline drawn after.
 * - `stagger`: a list whose children fade up one after the other (cards, icons, columns).
 */
export type MotionKind = "lines" | "reveal" | "fade" | "photo" | "quote" | "stagger";

/** `{...motion("reveal")}` on any element. */
export function motion(kind: MotionKind) {
  return { "data-motion": kind } as const;
}

/**
 * Light scroll parallax on a photo (desktop only), set on the next/image itself (its parent
 * must clip, `overflow-hidden`). `hero`: a background photo at the top of the page, which
 * moves down slower than the page; `drift`: a photo further down, slightly zoomed and drifting.
 */
export function parallax(kind: "hero" | "drift" = "drift") {
  return { "data-parallax": kind } as const;
}

/** Turns the scroll animations off inside this element (order form, summary). */
export const MOTION_OFF = { "data-motion-off": "" } as const;
