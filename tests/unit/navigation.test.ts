import { describe, expect, it } from "vitest";
import { navigationLinks } from "@lib/navigation";

describe("navigationLinks", () => {
  it("links the pages in the language of the page", () => {
    expect(navigationLinks("en", "/").map((link) => link.href)).toEqual(["/en/", "/en/#contact"]);
  });

  it("marks the homepage as current only on the homepage", () => {
    expect(navigationLinks("nl", "/")[0]?.current).toBe(true);
    expect(navigationLinks("nl", "/cv/").some((link) => link.current)).toBe(false);
  });
});
