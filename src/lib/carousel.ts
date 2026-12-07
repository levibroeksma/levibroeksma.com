/**
 * Scroll position of a carousel rail.
 * @property progress - How far the rail is scrolled, from 0 at the start to 1 at the end.
 * @property visible - Part of the rail that is in view, from 0 to 1.
 * @property atStart - True when the rail cannot scroll back.
 * @property atEnd - True when the rail cannot scroll on.
 */
export interface CarouselState {
  progress: number;
  visible: number;
  atStart: boolean;
  atEnd: boolean;
}

/** Calculates the carousel state from the scroll values of the rail. Allows one pixel for rounding. */
export function carouselState(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
): CarouselState {
  const range = Math.max(scrollWidth - clientWidth, 0);
  return {
    progress: range > 0 ? Math.min(Math.max(scrollLeft / range, 0), 1) : 1,
    visible: scrollWidth > 0 ? Math.min(clientWidth / scrollWidth, 1) : 1,
    atStart: scrollLeft <= 1,
    atEnd: scrollLeft >= range - 1,
  };
}

/**
 * Calculates where the rail must scroll to show the previous or next card.
 * The result is always a card position inside the scroll range, also when a smooth scroll is still busy.
 */
export function carouselTarget(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
  step: number,
  direction: -1 | 1,
): number {
  const range = Math.max(scrollWidth - clientWidth, 0);
  if (step <= 0) return Math.min(Math.max(scrollLeft, 0), range);
  const card = Math.round(Math.min(scrollLeft, range) / step);
  return Math.min(Math.max((card + direction) * step, 0), range);
}

/**
 * Connects the previous and next buttons, the arrow keys and the progress line to the rail.
 * Without this script the rail still scrolls and the controls stay hidden.
 */
export function initCarousel(root: HTMLElement): void {
  const rail = root.querySelector<HTMLElement>("[data-carousel-rail]");
  const controls = root.querySelector<HTMLElement>("[data-carousel-controls]");
  const previous = root.querySelector<HTMLButtonElement>("[data-carousel-previous]");
  const next = root.querySelector<HTMLButtonElement>("[data-carousel-next]");
  const progress = root.querySelector<HTMLElement>("[data-carousel-progress]");
  if (!rail || !controls || !previous || !next || !progress) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cardStep = () => {
    const card = rail.firstElementChild;
    const gap = Number.parseFloat(getComputedStyle(rail).columnGap) || 0;
    return card instanceof HTMLElement ? card.offsetWidth + gap : rail.clientWidth;
  };
  let pending: number | undefined;
  const move = (direction: -1 | 1) => {
    const from = pending ?? rail.scrollLeft;
    const state = carouselState(from, rail.scrollWidth, rail.clientWidth);
    if (direction < 0 ? state.atStart : state.atEnd) return;
    pending = carouselTarget(from, rail.scrollWidth, rail.clientWidth, cardStep(), direction);
    rail.scrollTo({ left: pending, behavior: reducedMotion.matches ? "auto" : "smooth" });
  };
  const update = () => {
    if (pending !== undefined && Math.abs(rail.scrollLeft - pending) <= 1) pending = undefined;
    const state = carouselState(rail.scrollLeft, rail.scrollWidth, rail.clientWidth);
    previous.setAttribute("aria-disabled", String(state.atStart));
    next.setAttribute("aria-disabled", String(state.atEnd));
    progress.style.setProperty("--progress", String(state.progress));
    progress.style.setProperty("--visible", String(state.visible));
    controls.hidden = state.visible >= 1;
  };

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  rail.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  });
  const release = () => {
    pending = undefined;
  };
  rail.addEventListener("pointerdown", release, { passive: true });
  rail.addEventListener("wheel", release, { passive: true });
  rail.addEventListener("scrollend", release);
  rail.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(rail);
  root.toggleAttribute("data-carousel-ready", true);
  update();
}
