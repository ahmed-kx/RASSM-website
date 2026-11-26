// Programmatic scrolling that works with or without the smooth scroll (Lenis, desktop only).
// Lenis is loaded lazily by the motion runtime, which registers it here; this file stays tiny
// so the order form can import it without pulling GSAP or Lenis.

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** The part of Lenis the site calls. */
export interface SmoothScroller {
  scrollTo(target: HTMLElement, options: { offset?: number; immediate?: boolean }): void;
}

let scroller: SmoothScroller | null = null;

export function setSmoothScroller(next: SmoothScroller | null): void {
  scroller = next;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Scrolls `element` to the top (`start`) or the middle (`center`) of the screen: through Lenis
 * when it runs, natively otherwise; instantly when the visitor prefers reduced motion.
 */
export function scrollToElement(element: HTMLElement, block: "start" | "center" = "start"): void {
  const reduced = prefersReducedMotion();
  if (scroller && !reduced) {
    const offset =
      block === "center" ? -(window.innerHeight - element.getBoundingClientRect().height) / 2 : 0;
    scroller.scrollTo(element, { offset });
    return;
  }
  element.scrollIntoView({ block, behavior: reduced ? "auto" : "smooth" });
}
