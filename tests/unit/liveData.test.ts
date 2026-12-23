import { describe, expect, it } from "vitest";
import {
  applyLiveNumbers,
  changelogUrl,
  countGameCards,
  parseRelease,
  repositoryPath,
  restLabel,
  splitPlaceholder,
  type LiveCaseStudyText,
} from "@lib/liveData";

const gameCards = `
import type { RulesetVersionKey } from "@lib/types";
/** Lists \`GAME_CARDS\` and mentions rulesetVersionKey: in a comment. */
export const GAME_CARDS: readonly GameCardDescriptor[] = [
  {
    rulesetVersionKey: "501_V2",
    title: "501",
  },
  {
    rulesetVersionKey: "121_V1",
    title: "121",
  },
];

export const GAME_GROUPS = [{ rulesetVersionKey: "not a card" }];
`;

describe("countGameCards", () => {
  it("counts only the entries of GAME_CARDS", () => {
    expect(countGameCards(gameCards)).toBe(2);
  });

  it("gives undefined when the list is missing or empty", () => {
    expect(countGameCards("export const OTHER = [];")).toBeUndefined();
    expect(countGameCards("export const GAME_CARDS = [\n];")).toBeUndefined();
  });
});

describe("repositoryPath", () => {
  it("reads owner and name from a GitHub URL", () => {
    expect(repositoryPath("https://github.com/levibroeksma/dart-analytics")).toBe(
      "levibroeksma/dart-analytics",
    );
    expect(repositoryPath("https://github.com/levibroeksma/dart-analytics/")).toBe(
      "levibroeksma/dart-analytics",
    );
  });

  it("gives undefined for other URLs", () => {
    expect(repositoryPath("https://gitlab.com/example/project")).toBeUndefined();
  });
});

describe("changelogUrl", () => {
  it("points to the latest release", () => {
    expect(changelogUrl("https://github.com/example/app/")).toBe(
      "https://github.com/example/app/releases/latest",
    );
  });
});

describe("parseRelease", () => {
  it("reads the tag and publication time", () => {
    expect(parseRelease({ tag_name: "v1.2.3", published_at: "2026-12-16T10:09:02Z" })).toEqual({
      version: "v1.2.3",
      published: "2026-12-16T10:09:02Z",
    });
  });

  it("gives undefined for an unexpected response", () => {
    expect(parseRelease({ message: "Not Found" })).toBeUndefined();
    expect(parseRelease(null)).toBeUndefined();
  });
});

describe("applyLiveNumbers", () => {
  const text: LiveCaseStudyText = {
    stats: [{ value: "18", live: "gameModes" }, { value: "15" }],
    features: {
      modes: {
        total: 18,
        live: "gameModes",
        title: { lead: "{total}", accent: "game modes" },
        tags: ["501", "121", "Cricket"],
      },
    },
  };

  it("uses the live value where one is available", () => {
    const result = applyLiveNumbers(text, { gameModes: 32 });
    expect(result.live).toBe(true);
    expect(result.text.stats.map((stat) => stat.value)).toEqual(["32", "15"]);
    expect(result.text.features.modes.total).toBe(32);
  });

  it("keeps the content values without live data", () => {
    const result = applyLiveNumbers(text, {});
    expect(result.live).toBe(false);
    expect(result.text.stats.map((stat) => stat.value)).toEqual(["18", "15"]);
    expect(result.text.features.modes.total).toBe(18);
  });
});

describe("restLabel", () => {
  it("counts the modes that the tags don't name", () => {
    expect(restLabel(33, 9)).toBe("+24");
    expect(restLabel(9, 9)).toBe("");
  });
});

describe("splitPlaceholder", () => {
  it("splits a text around the placeholder", () => {
    expect(splitPlaceholder("{total}", "total")).toEqual(["", ""]);
    expect(splitPlaceholder("updated {date} here", "date")).toEqual(["updated ", " here"]);
  });
});
