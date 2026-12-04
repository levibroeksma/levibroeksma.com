/**
 * The place of a tag on an orbit ring, as a share of the orbit size.
 * @property x - Centre from the left, in percent of the orbit width.
 * @property y - Centre from the top, in percent of the orbit height.
 */
export interface OrbitPoint {
  x: number;
  y: number;
}

/**
 * Spreads `count` tags evenly over a ring. `radius` is in percent of the
 * orbit size, `startAngle` in degrees clockwise from the right. Give `slots`
 * to spread over more places than tags, which leaves the last slots empty.
 */
export function orbitPoints(
  count: number,
  radius: number,
  startAngle: number,
  slots = count,
): OrbitPoint[] {
  const step = 360 / slots;
  return Array.from({ length: count }, (_, index) => {
    const angle = ((startAngle + index * step) * Math.PI) / 180;
    return {
      x: Math.round((50 + radius * Math.cos(angle)) * 100) / 100,
      y: Math.round((50 + radius * Math.sin(angle)) * 100) / 100,
    };
  });
}
