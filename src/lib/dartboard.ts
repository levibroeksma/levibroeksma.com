export const boardOrder = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

export const boardRadii = {
  bull: 6.35,
  outerBull: 15.9,
  treble: 97,
  trebleOuter: 107,
  double: 162,
  edge: 170,
};

/**
 * A point on the board, in board units with the bull at 0,0.
 * @property x - Distance to the right of the bull.
 * @property y - Distance below the bull.
 */
export interface BoardPoint {
  x: number;
  y: number;
}

function segmentPoint(segment: number, radius: number): BoardPoint {
  const angle = (boardOrder.indexOf(segment) * 18 * Math.PI) / 180;
  return { x: radius * Math.sin(angle), y: -radius * Math.cos(angle) };
}

/**
 * The place on the board that shows a number: the segment for 1 to 20, the
 * double for even numbers up to 40, the treble for multiples of 3 up to 60,
 * and the bull for everything else.
 * @param singleRadius - Distance from the bull for a single segment.
 */
export function boardTarget(value: number, singleRadius: number): BoardPoint {
  const doubleRadius = (boardRadii.double + boardRadii.edge) / 2;
  const trebleRadius = (boardRadii.treble + boardRadii.trebleOuter) / 2;
  if (!Number.isInteger(value) || value < 1) return { x: 0, y: 0 };
  if (value <= 20) return segmentPoint(value, singleRadius);
  if (value <= 40 && value % 2 === 0) return segmentPoint(value / 2, doubleRadius);
  if (value <= 60 && value % 3 === 0) return segmentPoint(value / 3, trebleRadius);
  if (value === 25) return segmentPoint(20, (boardRadii.bull + boardRadii.outerBull) / 2);
  return { x: 0, y: 0 };
}
