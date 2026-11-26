"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type * as MotionRuntimeModule from "@/lib/motion/runtime";
import { prefersReducedMotion } from "@/lib/motion/smooth-scroll";
import { routes } from "@/lib/routes";

type MotionRuntime = typeof MotionRuntimeModule;

let runtime: Promise<MotionRuntime> | null = null;
let pageReady: Promise<void> | null = null;

/** GSAP, ScrollTrigger, SplitText and Lenis: one chunk, downloaded only when used. */
function loadRuntime(): Promise<MotionRuntime> {
  runtime ??= import("@/lib/motion/runtime");
  return runtime;
}

/** Events showing the visitor is about to scroll or act: the runtime is needed now. */
const INTERACTION_EVENTS = ["wheel", "scroll", "touchstart", "pointerdown", "keydown"] as const;
/** Without any interaction, the runtime loads this long after the page has loaded. */
const LOAD_DELAY_MS = 2500;

/**
 * The page has loaded, the visitor interacts (or a short delay has passed), the browser is idle
 * and the fonts are ready (SplitText measures lines). Nothing of the runtime competes with the
 * first render: before that, only elements still below the fold could be animated anyway.
 */
function whenPageReady(): Promise<void> {
  pageReady ??= new Promise<void>((resolve) => {
    const idle = () => {
      // Safari has no requestIdleCallback.
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => resolve(), { timeout: 1000 });
      } else {
        setTimeout(resolve, 100);
      }
    };
    const afterLoad = () => {
      let done = false;
      const go = () => {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        INTERACTION_EVENTS.forEach((name) => window.removeEventListener(name, go));
        idle();
      };
      const timer = window.setTimeout(go, LOAD_DELAY_MS);
      INTERACTION_EVENTS.forEach((name) =>
        window.addEventListener(name, go, { once: true, passive: true }),
      );
    };
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
  }).then(() => document.fonts.ready.then(() => undefined));
  return pageReady;
}

/** Pages without any animation (CLAUDE.md > Animations). */
const STILL_PAGES: readonly string[] = [routes.orderReceived];

/**
 * Public site only (mounted by app/(site)/layout.tsx): starts the smooth scroll once and the
 * scroll animations of each page, after the page has loaded. Nothing happens when the visitor
 * prefers reduced motion; if the runtime fails to load, the page simply stays still.
 */
export function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    whenPageReady()
      .then(loadRuntime)
      .then((motion) => {
        if (!cancelled) stop = motion.startSmoothScroll();
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || STILL_PAGES.includes(pathname)) return;
    let cancelled = false;
    let frame = 0;
    let stop: (() => void) | undefined;
    whenPageReady()
      .then(loadRuntime)
      .then((motion) => {
        // Next frame: the router has restored the scroll position of the new page.
        frame = window.requestAnimationFrame(() => {
          if (!cancelled) stop = motion.animatePage();
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      stop?.();
    };
  }, [pathname]);

  return null;
}
