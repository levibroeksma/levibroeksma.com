import { describe, expect, it } from "vitest";
import { orbitPoints } from "@lib/orbit";

describe("orbitPoints", () => {
  it("spreads tags evenly from the start angle", () => {
    expect(orbitPoints(4, 25, 0)).toEqual([
      { x: 75, y: 50 },
      { x: 50, y: 75 },
      { x: 25, y: 50 },
      { x: 50, y: 25 },
    ]);
  });

  it("leaves the top slot free on the tools ring", () => {
    const points = orbitPoints(13, 48, -90 + 360 / 14, 14);
    expect(points[0]).toEqual({ x: 70.83, y: 6.75 });
    expect(points.some((point) => point.x === 50 && point.y === 2)).toBe(false);
  });
});
