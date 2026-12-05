import { describe, expect, it } from "vitest";
import { newTabAttributes, socialLinks } from "@lib/externalLinks";

describe("newTabAttributes", () => {
  it("opens the link in a new tab without access to this page", () => {
    expect(newTabAttributes).toEqual({ target: "_blank", rel: "noopener noreferrer" });
  });
});

describe("socialLinks", () => {
  it("lists LinkedIn and GitHub with the profile URLs", () => {
    const links = socialLinks({
      linkedin: "https://www.linkedin.com/in/example/",
      github: "https://github.com/example",
    });
    expect(links).toEqual([
      { name: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/example/" },
      { name: "GitHub", icon: "github", href: "https://github.com/example" },
    ]);
  });
});
