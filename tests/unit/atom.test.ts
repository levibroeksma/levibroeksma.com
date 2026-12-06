import { describe, expect, it } from "vitest";
import { atomOrbits, atomPoint, atomTagStyle, orbitMinorRadius } from "@lib/atom";

describe("atomPoint", () => {
  it("puts the first tag of the first orbit at its start angle", () => {
    const point = atomPoint(0, 0, 3, 0);
    const [orbit] = atomOrbits;
    if (!orbit) throw new Error("No orbits");
    const turn = (orbit.turn * Math.PI) / 180;
    expect(point.x).toBeCloseTo(orbit.radius * Math.cos(turn), 2);
    expect(point.y).toBeCloseTo(orbit.radius * Math.sin(turn), 2);
    expect(point.depth).toBe(0.5);
    expect(point.front).toBe(false);
  });

  it("keeps every tag on its orbit while it moves", () => {
    for (const [orbitIndex, orbit] of atomOrbits.entries()) {
      for (const seconds of [0, 7.5, 42]) {
        const point = atomPoint(orbitIndex, 1, 5, seconds);
        const turn = (-orbit.turn * Math.PI) / 180;
        const flatX = point.x * Math.cos(turn) - point.y * Math.sin(turn);
        const flatY = point.x * Math.sin(turn) + point.y * Math.cos(turn);
        const onEllipse = (flatX / orbit.radius) ** 2 + (flatY / orbitMinorRadius(orbit)) ** 2;
        expect(onEllipse).toBeCloseTo(1, 2);
      }
    }
  });

  it("moves inner orbits faster than outer orbits", () => {
    const speeds = atomOrbits.map((orbit) => orbit.speed);
    expect(speeds).toEqual([...speeds].sort((first, second) => second - first));
  });

  it("throws for an orbit that does not exist", () => {
    expect(() => atomPoint(atomOrbits.length, 0, 1, 0)).toThrow();
  });
});

describe("atomTagStyle", () => {
  it("shows near tags full size above the core and far tags smaller behind it", () => {
    expect(atomTagStyle({ x: 1, y: 2, depth: 1, front: true })).toEqual({
      "--x": "1",
      "--y": "2",
      "--scale": "1",
      "--opacity": "1",
      "--layer": "104",
    });
    expect(atomTagStyle({ x: 0, y: 0, depth: 0, front: false })).toMatchObject({
      "--scale": "0.82",
      "--opacity": "0.6",
      "--layer": "1",
    });
  });
});
