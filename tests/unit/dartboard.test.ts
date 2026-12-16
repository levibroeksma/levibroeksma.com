import { describe, expect, it } from "vitest";
import { boardRadii, boardTarget } from "@lib/dartboard";

const distance = ({ x, y }: { x: number; y: number }) => Math.hypot(x, y);

describe("boardTarget", () => {
  it("puts 1 to 20 on its single segment at the given radius", () => {
    const twenty = boardTarget(20, 100);
    expect(twenty.x).toBeCloseTo(0);
    expect(twenty.y).toBeCloseTo(-100);
    expect(boardTarget(6, 100).x).toBeCloseTo(100);
  });

  it("puts even numbers up to 40 on the double of their half", () => {
    const point = boardTarget(32, 100);
    expect(distance(point)).toBeCloseTo((boardRadii.double + boardRadii.edge) / 2);
    expect(point.x).toBeLessThan(0);
    expect(point.y).toBeGreaterThan(0);
  });

  it("puts odd multiples of 3 up to 60 on the treble", () => {
    expect(distance(boardTarget(57, 100))).toBeCloseTo(
      (boardRadii.treble + boardRadii.trebleOuter) / 2,
    );
  });

  it("puts 25 on the outer bull and other numbers on the bull", () => {
    expect(distance(boardTarget(25, 100))).toBeCloseTo(
      (boardRadii.bull + boardRadii.outerBull) / 2,
    );
    expect(boardTarget(501, 100)).toEqual({ x: 0, y: 0 });
    expect(boardTarget(Number.NaN, 100)).toEqual({ x: 0, y: 0 });
  });
});
