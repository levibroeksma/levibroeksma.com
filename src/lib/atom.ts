/**
 * One electron orbit of the stack atom: a circle tilted away from the viewer.
 * @property radius - Radius in percent of the atom width.
 * @property tilt - Tilt of the circle in degrees. 0 is a flat circle, 90 is a line.
 * @property turn - Rotation of the orbit on screen, in degrees clockwise.
 * @property speed - Degrees per second along the orbit.
 */
export interface AtomOrbit {
  radius: number;
  tilt: number;
  turn: number;
  speed: number;
}

/**
 * The place of a tag on its orbit at one moment.
 * @property x - Offset from the atom centre, in percent of the atom width.
 * @property y - Offset from the atom centre, in percent of the atom width.
 * @property depth - 0 at the far side of the orbit, 1 at the near side.
 * @property front - True when the tag is in front of the core.
 */
export interface AtomPoint {
  x: number;
  y: number;
  depth: number;
  front: boolean;
}

/** The four orbits, from data and cloud inside to tools outside. */
export const atomOrbits: AtomOrbit[] = [
  { radius: 17.58, tilt: 58, turn: -58, speed: 5 },
  { radius: 26.67, tilt: 62, turn: 52, speed: 3.8 },
  { radius: 37.58, tilt: 64, turn: -24, speed: 2.8 },
  { radius: 48.79, tilt: 66, turn: 14, speed: 2 },
];

/** Start angle step between orbits, so tags of different orbits do not start in one line. */
const orbitOffset = 23;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const round = (value: number) => Math.round(value * 1000) / 1000;

/** Vertical radius of an orbit on screen, before its rotation. */
export function orbitMinorRadius(orbit: AtomOrbit): number {
  return round(orbit.radius * Math.cos(toRadians(orbit.tilt)));
}

/**
 * Calculates where tag `index` of `count` on orbit `orbitIndex` is after `seconds`.
 * The tags are spread evenly over the orbit.
 */
export function atomPoint(
  orbitIndex: number,
  index: number,
  count: number,
  seconds: number,
): AtomPoint {
  const orbit = atomOrbits[orbitIndex];
  if (!orbit) throw new Error(`No atom orbit ${orbitIndex}`);
  const angle = toRadians((index * 360) / count + orbitIndex * orbitOffset + seconds * orbit.speed);
  const flatX = orbit.radius * Math.cos(angle);
  const flatY = orbitMinorRadius(orbit) * Math.sin(angle);
  const turn = toRadians(orbit.turn);
  const near = Math.sin(angle);
  return {
    x: round(flatX * Math.cos(turn) - flatY * Math.sin(turn)),
    y: round(flatX * Math.sin(turn) + flatY * Math.cos(turn)),
    depth: round((near + 1) / 2),
    front: near > 0,
  };
}

/** CSS custom properties that place a tag: position, size and fade by depth, and stacking order. */
export function atomTagStyle(point: AtomPoint): Record<string, string> {
  return {
    "--x": String(point.x),
    "--y": String(point.y),
    "--scale": String(round(0.82 + 0.18 * point.depth)),
    "--opacity": String(round(0.6 + 0.4 * point.depth)),
    "--layer": String(point.front ? 4 + Math.round(point.depth * 100) : 1),
  };
}

/** Speed factor while the pointer is over the atom, so a tag is easier to read. */
const hoverRate = 0.25;

/**
 * Animates the tags of a stack atom. Tags need `data-orbit`, `data-index` and `data-count`.
 * The animation stops with reduced motion, when the atom is out of view, and with the pause button.
 */
export function initAtom(root: HTMLElement): void {
  const atom = root.querySelector<HTMLElement>("[data-atom]");
  const pause = root.querySelector<HTMLButtonElement>("[data-atom-pause]");
  if (!atom) return;
  const tags = [...atom.querySelectorAll<HTMLElement>("[data-orbit]")].map((element) => ({
    element,
    orbit: Number(element.dataset.orbit),
    index: Number(element.dataset.index),
    count: Number(element.dataset.count),
  }));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let seconds = 0;
  let rate = 1;
  let hovered = false;
  let paused = false;
  let inView = false;
  let frame = 0;
  let last = 0;

  const place = () => {
    for (const tag of tags) {
      const style = atomTagStyle(atomPoint(tag.orbit, tag.index, tag.count, seconds));
      for (const [name, value] of Object.entries(style)) tag.element.style.setProperty(name, value);
    }
  };

  const tick = (now: number) => {
    const elapsed = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    rate += ((hovered ? hoverRate : 1) - rate) * Math.min(1, elapsed * 4);
    seconds += elapsed * rate;
    place();
    frame = requestAnimationFrame(tick);
  };

  const update = () => {
    const running = inView && !paused && !reducedMotion.matches && !document.hidden;
    if (running && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    } else if (!running && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  new IntersectionObserver((entries) => {
    inView = entries.some((entry) => entry.isIntersecting);
    update();
  }).observe(atom);
  reducedMotion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  atom.addEventListener("pointerenter", () => (hovered = true));
  atom.addEventListener("pointerleave", () => (hovered = false));

  if (pause) {
    pause.hidden = false;
    pause.addEventListener("click", () => {
      paused = !paused;
      pause.toggleAttribute("data-paused", paused);
      const label = pause.querySelector<HTMLElement>("[data-label]");
      if (label) label.textContent = (paused ? pause.dataset.play : pause.dataset.pause) ?? "";
      update();
    });
  }

  for (const item of root.querySelectorAll<HTMLElement>("[data-key-orbit]")) {
    item.addEventListener("pointerenter", () => {
      atom.dataset.active = item.dataset.keyOrbit;
    });
    item.addEventListener("pointerleave", () => {
      delete atom.dataset.active;
    });
  }
}
