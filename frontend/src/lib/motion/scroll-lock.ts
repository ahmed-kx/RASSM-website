// Page scroll lock shared by every overlay of the public site (mobile menu, filter drawer,
// size guide). It hides the page overflow (native scroll) and tells the smooth scroll (Lenis)
// to stop, so the page behind an overlay never moves. Locks can nest: the page scrolls again
// once every overlay has released its lock.

type Listener = (locked: boolean) => void;

let locks = 0;
let previousOverflow = "";
const listeners = new Set<Listener>();

export function isPageScrollLocked(): boolean {
  return locks > 0;
}

/** Called with `true` when the first lock is taken and `false` when the last one is released. */
export function onPageScrollLockChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Locks the page scroll and returns the function releasing this lock (safe to call twice). */
export function lockPageScroll(): () => void {
  locks += 1;
  if (locks === 1) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    listeners.forEach((listener) => listener(true));
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks -= 1;
    if (locks === 0) {
      document.body.style.overflow = previousOverflow;
      listeners.forEach((listener) => listener(false));
    }
  };
}
