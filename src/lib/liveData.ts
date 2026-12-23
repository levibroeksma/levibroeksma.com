/**
 * The latest published release of a repository.
 * @property version - Tag of the release, such as `v0.241.5`.
 * @property published - Publication time as an ISO 8601 string.
 */
export interface Release {
  version: string;
  published: string;
}

/**
 * A number that is read from a file in the project's repository at build time.
 * @property path - File path in the repository.
 * @property count - Reads the number from the file content, or `undefined` if the file has changed shape.
 */
export interface LiveMetric {
  path: string;
  count: (source: string) => number | undefined;
}

/** Counts the entries of the `GAME_CARDS` list in the Dart Analytics games page source. */
export function countGameCards(source: string): number | undefined {
  const start = source.indexOf("export const GAME_CARDS");
  if (start === -1) return undefined;
  const end = source.indexOf("\n];", start);
  if (end === -1) return undefined;
  const count = source.slice(start, end).match(/^\s*rulesetVersionKey:/gm)?.length ?? 0;
  return count > 0 ? count : undefined;
}

export const liveMetrics = {
  gameModes: { path: "app/src/lib/game/rulesets/games-visibility.ts", count: countGameCards },
} satisfies Record<string, LiveMetric>;

export type LiveMetricName = keyof typeof liveMetrics;

/** Gives `owner/name` for a GitHub repository URL, or `undefined` for another URL. */
export function repositoryPath(url: string): string | undefined {
  const match = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?$/.exec(url);
  return match?.[1];
}

/** URL of the latest release page of a GitHub repository. */
export function changelogUrl(repository: string): string {
  return `${repository.replace(/\/$/, "")}/releases/latest`;
}

/** Reads the release tag and time from a GitHub "latest release" API response. */
export function parseRelease(body: unknown): Release | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const { tag_name: version, published_at: published } = body as Record<string, unknown>;
  if (typeof version !== "string" || typeof published !== "string") return undefined;
  return { version, published };
}

const timeout = 5000;
const cache = new Map<string, Promise<string | undefined>>();

function fetchText(url: string, headers: Record<string, string> = {}): Promise<string | undefined> {
  const cached = cache.get(url);
  if (cached) return cached;
  const request = fetch(url, { headers, signal: AbortSignal.timeout(timeout) })
    .then((response) => (response.ok ? response.text() : undefined))
    .catch(() => undefined)
    .then((text) => {
      if (text === undefined) console.warn(`liveData: could not read ${url}, using fallback`);
      return text;
    });
  cache.set(url, request);
  return request;
}

function apiHeaders(): Record<string, string> {
  const token = process.env["GITHUB_TOKEN"];
  return {
    accept: "application/vnd.github+json",
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };
}

/** The latest release of a GitHub repository, or `undefined` if GitHub can't be reached. */
export async function latestRelease(repository: string): Promise<Release | undefined> {
  const path = repositoryPath(repository);
  if (!path) return undefined;
  const body = await fetchText(
    `https://api.github.com/repos/${path}/releases/latest`,
    apiHeaders(),
  );
  if (body === undefined) return undefined;
  try {
    return parseRelease(JSON.parse(body));
  } catch {
    return undefined;
  }
}

/** A live number from the repository, or `undefined` if it can't be read. */
export async function liveMetric(
  repository: string,
  name: LiveMetricName,
): Promise<number | undefined> {
  const path = repositoryPath(repository);
  if (!path) return undefined;
  const metric = liveMetrics[name];
  const source = await fetchText(`https://raw.githubusercontent.com/${path}/HEAD/${metric.path}`);
  return source === undefined ? undefined : metric.count(source);
}

/**
 * The parts of a case study text that can hold live numbers.
 * @property stats - Stats, each with an optional live metric that replaces its value.
 * @property features - Feature grid, with the game modes card and its total.
 */
export interface LiveCaseStudyText {
  stats: { value: string; live?: LiveMetricName | undefined }[];
  features: {
    modes: {
      total: number;
      live?: LiveMetricName | undefined;
      title: { lead: string; accent: string; trail?: string | undefined };
      tags: string[];
    };
  };
}

/**
 * Puts live numbers into a case study text: the values of live stats and the
 * total of the game modes card.
 * @param metrics - Live values by metric name. A missing value keeps the content value.
 * @returns The text, and `live` true if at least one live value was used.
 */
export function applyLiveNumbers<Text extends LiveCaseStudyText>(
  text: Text,
  metrics: Partial<Record<LiveMetricName, number>>,
): { text: Text; live: boolean } {
  let live = false;
  const valueOf = (name: LiveMetricName | undefined) => {
    const value = name === undefined ? undefined : metrics[name];
    if (value !== undefined) live = true;
    return value;
  };
  const stats = text.stats.map((stat) => {
    const value = valueOf(stat.live);
    return value === undefined ? stat : { ...stat, value: String(value) };
  });
  const { modes } = text.features;
  const total = valueOf(modes.live) ?? modes.total;
  return {
    text: { ...text, stats, features: { ...text.features, modes: { ...modes, total } } },
    live,
  };
}

/** The "+N" tag for the game modes that the named tags don't show, or an empty string. */
export function restLabel(total: number, named: number): string {
  return total > named ? `+${total - named}` : "";
}

/** Splits a text around a placeholder such as `{total}`. */
export function splitPlaceholder(template: string, placeholder: string): [string, string] {
  const [before = "", after = ""] = template.split(`{${placeholder}}`);
  return [before, after];
}

/** Reads every live metric that a case study text uses. */
export async function readLiveMetrics(
  text: LiveCaseStudyText,
  repository: string,
): Promise<Partial<Record<LiveMetricName, number>>> {
  const names = new Set<LiveMetricName>();
  for (const stat of text.stats) if (stat.live) names.add(stat.live);
  if (text.features.modes.live) names.add(text.features.modes.live);
  const entries = await Promise.all(
    [...names].map(async (name) => [name, await liveMetric(repository, name)] as const),
  );
  return Object.fromEntries(entries.filter(([, value]) => value !== undefined));
}
