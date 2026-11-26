// Motion runtime of the public site: GSAP + ScrollTrigger + SplitText animations and the Lenis
// smooth scroll. Loaded lazily by <SiteMotion /> once the page has loaded (never on the
// dashboard, never with reduced motion), so none of it delays the first render.
//
// Rules (see CLAUDE.md > Animations): transform and opacity only, short and soft; nothing that is
// already on screen is hidden (only elements still below the fold are prepared), so a slow or
// failed load never leaves content invisible; everything is reverted on page change.

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import type { MotionKind } from "./attributes";
import { isPageScrollLocked, onPageScrollLockChange } from "./scroll-lock";
import { setSmoothScroller } from "./smooth-scroll";

gsap.registerPlugin(ScrollTrigger, SplitText);
// Mobile address bars resize the viewport while scrolling: no refresh (and no jump) for that.
ScrollTrigger.config({ ignoreMobileResize: true });

const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";
const DESKTOP_QUERY = "(min-width: 1024px)";
/** Smooth scroll: mouse or trackpad only (touch devices keep their native scroll). */
const SMOOTH_SCROLL_QUERY = `${MOTION_QUERY} and (hover: hover) and (pointer: fine)`;

const EASE = "power3.out";
const SOFT_EASE = "power2.out";
/** Reveal when the top of the element reaches 90% of the screen (or the end of the page). */
const START = "clamp(top 90%)";
/** Delay between elements entering together (label, then title, then text...). */
const SEQUENCE_STEP = 0.1;

/** Overlays scroll natively inside (Lenis ignores their wheel events). */
const OVERLAY_SELECTOR = 'dialog, [role="dialog"], [aria-modal="true"]';
const OFF_SELECTOR = "[data-motion-off]";
const INTRO_SELECTOR = ".motion-intro, .motion-intro-quote";

const MOTION_KINDS: readonly MotionKind[] = [
  "lines",
  "reveal",
  "fade",
  "photo",
  "quote",
  "stagger",
];

function motionKind(element: HTMLElement): MotionKind | null {
  const kind = MOTION_KINDS.find((value) => value === element.dataset.motion);
  return kind ?? null;
}

/** Fully under the bottom of the screen: preparing it (hiding it) cannot cause a flash. */
function isBelowFold(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.top > window.innerHeight;
}

function pick(selector: string): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(
    (element) => !element.closest(OFF_SELECTOR) && !element.matches(INTRO_SELECTOR),
  );
}

function debounce(callback: () => void, ms: number) {
  let timer = 0;
  const debounced = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(callback, ms);
  };
  debounced.cancel = () => window.clearTimeout(timer);
  return debounced;
}

/**
 * Builds the paused reveal of one element. `from` tweens render their start state at once,
 * which hides the element until the timeline plays.
 */
function prepareReveal(element: HTMLElement, kind: MotionKind, desktop: boolean) {
  const timeline = gsap.timeline({ paused: true });

  switch (kind) {
    case "lines": {
      const split = SplitText.create(element, { type: "lines", aria: "auto" });
      timeline
        .from(split.lines, { opacity: 0, y: 18, duration: 0.9, ease: EASE, stagger: 0.09 })
        // Back to the original markup once on screen (resizing, screen readers, selection).
        .add(() => split.revert());
      break;
    }
    case "reveal":
      timeline.from(element, {
        opacity: 0,
        y: 16,
        duration: 0.8,
        ease: EASE,
        clearProps: "opacity,transform",
      });
      break;
    case "fade":
      timeline.from(element, {
        opacity: 0,
        y: 10,
        duration: 1,
        ease: SOFT_EASE,
        clearProps: "opacity,transform",
      });
      break;
    case "photo": {
      timeline.from(element, { opacity: 0, duration: 1.1, ease: SOFT_EASE, clearProps: "opacity" });
      const image = element.querySelector<HTMLElement>("img");
      // A photo with a desktop parallax keeps its own transform.
      if (image && !(desktop && image.dataset.parallax)) {
        timeline.from(
          image,
          { scale: 1.06, duration: 1.4, ease: SOFT_EASE, clearProps: "transform" },
          0,
        );
      }
      break;
    }
    case "quote": {
      timeline.from(element, {
        opacity: 0,
        rotation: "+=6",
        y: "+=10",
        duration: 1,
        ease: SOFT_EASE,
        delay: 0.3,
        clearProps: "opacity,transform",
      });
      const underline = element.querySelector("svg");
      if (underline) {
        timeline.from(
          underline,
          {
            scaleX: 0,
            transformOrigin: "0% 50%",
            duration: 0.6,
            ease: "power2.inOut",
            clearProps: "transform",
          },
          "-=0.45",
        );
      }
      break;
    }
    case "stagger":
      break;
  }
  return timeline;
}

/**
 * Animates the current page. Returns the cleanup, which kills every tween and ScrollTrigger and
 * puts the markup back (SplitText) — called on page change and when reduced motion turns on.
 */
export function animatePage(): () => void {
  const media = gsap.matchMedia();

  media.add({ motion: MOTION_QUERY, desktop: DESKTOP_QUERY }, (context) => {
    const conditions = context.conditions ?? {};
    if (!conditions.motion) return;
    const desktop = Boolean(conditions.desktop);

    // 1. Titles, texts, photos, quotes, footer: one batch, so elements entering together
    //    follow each other in reading order.
    const blocks = pick("[data-motion]").filter(
      (element) => element.dataset.motion !== "stagger" && isBelowFold(element),
    );
    const reveals = new Map<Element, gsap.core.Timeline>();
    for (const element of blocks) {
      const kind = motionKind(element);
      if (kind) reveals.set(element, prepareReveal(element, kind, desktop));
    }
    if (reveals.size > 0) {
      ScrollTrigger.batch([...reveals.keys()], {
        start: START,
        once: true,
        interval: SEQUENCE_STEP,
        // context.add: what starts later is still killed by the cleanup.
        onEnter: (elements) =>
          context.add(() => {
            elements.forEach((element, index) => {
              const timeline = reveals.get(element);
              if (timeline) gsap.delayedCall(index * SEQUENCE_STEP, () => void timeline.play());
            });
          }),
      });
    }

    // 2. Lists (product cards, trust bar, values): each item fades up as it arrives. Items
    //    added later (collection filters) are not prepared: they simply appear.
    const items = pick('[data-motion="stagger"]')
      .flatMap((list) => Array.from(list.children))
      .filter(isBelowFold);
    if (items.length > 0) {
      gsap.set(items, { opacity: 0, y: 24 });
      ScrollTrigger.batch(items, {
        start: START,
        once: true,
        interval: SEQUENCE_STEP,
        onEnter: (entered) =>
          context.add(() => {
            gsap.to(entered, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: EASE,
              stagger: 0.08,
              overwrite: true,
              clearProps: "opacity,transform",
            });
          }),
      });
    }

    // 3. Very light parallax on large photos, desktop only.
    if (desktop) {
      for (const image of pick("img[data-parallax]")) {
        const frame = image.parentElement;
        if (!frame) continue;
        if (image.dataset.parallax === "hero") {
          // Top of the page: moves down slower than the page, from its resting place.
          gsap.to(image, {
            yPercent: 12,
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top top", end: "bottom top", scrub: true },
          });
        } else if (isBelowFold(frame)) {
          // Zoomed just enough that the drift never shows an edge.
          gsap.set(image, { scale: 1.12 });
          gsap.fromTo(
            image,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      }
    }

    // Positions follow layout changes (filters, FAQ answers, error messages, late images).
    // A refresh puts the scroll position back, which would cut a native smooth scroll short
    // (e.g. to the first invalid field of a form): it waits until the page stops scrolling.
    let lastScroll = 0;
    const onScroll = () => {
      lastScroll = performance.now();
    };
    const refresh = debounce(() => {
      if (performance.now() - lastScroll < 300) refresh();
      else ScrollTrigger.refresh();
    }, 250);
    const observer = new ResizeObserver(refresh);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      refresh.cancel();
    };
  });

  return () => media.revert();
}

/** Same-page anchor links (the skip link): smooth scroll, then focus like the browser would. */
function onAnchorClick(event: MouseEvent, lenis: Lenis) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self")) return;
  const url = new URL(link.href);
  const here = window.location;
  if (!url.hash || url.origin !== here.origin || url.pathname !== here.pathname) return;
  if (url.search !== here.search) return;
  const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  if (!target) return;

  event.preventDefault();
  lenis.scrollTo(target, { offset: 0 });
  if (here.hash !== url.hash) window.history.pushState(window.history.state, "", url.hash);
  if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) {
    target.setAttribute("tabindex", "-1");
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  }
  target.focus({ preventScroll: true });
}

/**
 * Lenis smooth scroll on computers (mouse or trackpad), synced with ScrollTrigger. Stops while an
 * overlay locks the page (scroll-lock.ts). Returns the cleanup.
 */
export function startSmoothScroll(): () => void {
  const media = gsap.matchMedia();

  media.add(SMOOTH_SCROLL_QUERY, () => {
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.12,
      stopInertiaOnNavigate: true,
      // No allowNestedScroll: over a horizontal row (category cards on tablets) it handed the
      // wheel to the browser and those steps were lost. Overlays scroll natively through this:
      prevent: (node) => node.matches(OVERLAY_SELECTOR),
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    if (isPageScrollLocked()) lenis.stop();
    const stopListening = onPageScrollLockChange((locked) => {
      if (locked) lenis.stop();
      else lenis.start();
    });
    // Capture: before Next.js links handle the click.
    const onClick = (event: MouseEvent) => onAnchorClick(event, lenis);
    document.addEventListener("click", onClick, true);
    setSmoothScroller(lenis);

    return () => {
      setSmoothScroller(null);
      document.removeEventListener("click", onClick, true);
      stopListening();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  });

  return () => media.revert();
}
