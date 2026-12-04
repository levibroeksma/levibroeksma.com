import { describe, expect, it } from "vitest";
import { classNames } from "@lib/classNames";

describe("classNames", () => {
  it("joins class names with a space", () => {
    expect(classNames("section", "section--wide")).toBe("section section--wide");
  });

  it("leaves out empty and falsy values", () => {
    expect(classNames("section", undefined, null, false, "")).toBe("section");
  });

  it("returns an empty string without names", () => {
    expect(classNames()).toBe("");
  });
});
