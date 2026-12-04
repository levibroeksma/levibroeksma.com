import { describe, expect, it } from "vitest";
import { carouselState } from "@lib/carousel";

describe("carouselState", () => {
  it("is at the start before scrolling", () => {
    expect(carouselState(0, 1600, 800)).toEqual({
      progress: 0,
      visible: 0.5,
      atStart: true,
      atEnd: false,
    });
  });

  it("is half way in the middle of the range", () => {
    const state = carouselState(400, 1600, 800);
    expect(state.progress).toBe(0.5);
    expect(state.atStart).toBe(false);
    expect(state.atEnd).toBe(false);
  });

  it("is at the end within one pixel of the range", () => {
    const state = carouselState(799.5, 1600, 800);
    expect(state.atEnd).toBe(true);
    expect(state.progress).toBeCloseTo(1, 2);
  });

  it("is at the start and the end when nothing scrolls", () => {
    expect(carouselState(0, 800, 800)).toEqual({
      progress: 1,
      visible: 1,
      atStart: true,
      atEnd: true,
    });
  });
});
