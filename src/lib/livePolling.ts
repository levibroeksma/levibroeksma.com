import type { Locale } from "@i18n";
import { boardTarget } from "@lib/dartboard";
import { formatDay } from "@lib/dates";
import {
  liveMetrics,
  parseRelease,
  repositoryPath,
  restLabel,
  type LiveMetricName,
  type Release,
} from "@lib/liveData";

export const pollInterval = 5 * 60 * 1000;

const checkInterval = 30 * 1000;

/**
 * Live data of one repository, as read in the browser.
 * @property release - Latest release, if GitHub answered.
 * @property metrics - Live values by metric name; a metric that could not be read is missing.
 */
export interface LiveSnapshot {
  release?: Release | undefined;
  metrics: Partial<Record<LiveMetricName, number>>;
}

const responses = new Map<string, { etag: string; body: string }>();

async function fetchText(url: string): Promise<string | undefined> {
  const cached = responses.get(url);
  try {
    const response = await fetch(url, {
      headers: cached ? { "if-none-match": cached.etag } : {},
    });
    if (response.status === 304 && cached) return cached.body;
    if (!response.ok) return undefined;
    const body = await response.text();
    const etag = response.headers.get("etag");
    if (etag) responses.set(url, { etag, body });
    return body;
  } catch {
    return undefined;
  }
}

function isMetricName(name: string | undefined): name is LiveMetricName {
  return name !== undefined && name in liveMetrics;
}

/** Reads the latest release and the given metrics of a GitHub repository from the browser. */
export async function readSnapshot(
  repository: string,
  names: Iterable<LiveMetricName>,
): Promise<LiveSnapshot> {
  const path = repositoryPath(repository);
  if (!path) return { metrics: {} };
  const releaseRequest = fetchText(`https://api.github.com/repos/${path}/releases/latest`);
  const metricRequests = [...new Set(names)].map(async (name) => {
    const metric = liveMetrics[name];
    const source = await fetchText(`https://raw.githubusercontent.com/${path}/HEAD/${metric.path}`);
    return [name, source === undefined ? undefined : metric.count(source)] as const;
  });
  const releaseBody = await releaseRequest;
  let release: Release | undefined;
  try {
    release = releaseBody === undefined ? undefined : parseRelease(JSON.parse(releaseBody));
  } catch {
    release = undefined;
  }
  const metrics: Partial<Record<LiveMetricName, number>> = {};
  for (const [name, value] of await Promise.all(metricRequests)) {
    if (value !== undefined) metrics[name] = value;
  }
  return { release, metrics };
}

function metricsUsedBy(root: HTMLElement): Set<LiveMetricName> {
  const names = new Set<LiveMetricName>();
  for (const element of root.querySelectorAll<Element>(
    "[data-live-metric], [data-live-rest], [data-live-callout]",
  )) {
    const name =
      element.getAttribute("data-live-metric") ??
      element.getAttribute("data-live-rest") ??
      element.getAttribute("data-live-callout");
    if (name !== null && isMetricName(name)) names.add(name);
  }
  return names;
}

function setTime(element: Element, locale: Locale, value: string | Date): void {
  const date = new Date(value);
  element.setAttribute("datetime", date.toISOString());
  element.textContent = formatDay(locale, date);
}

/** Writes a snapshot into the live elements of one root. Values that are missing stay as they are. */
export function applySnapshot(
  root: HTMLElement,
  snapshot: LiveSnapshot,
  locale: Locale,
  now: Date,
): void {
  const { release, metrics } = snapshot;
  if (release) {
    for (const element of root.querySelectorAll("[data-live-version]")) {
      element.textContent = release.version;
    }
    for (const element of root.querySelectorAll("[data-live-published]")) {
      setTime(element, locale, release.published);
    }
    for (const element of root.querySelectorAll<HTMLElement>("[data-live-release]")) {
      element.hidden = false;
    }
    for (const element of root.querySelectorAll("[data-live-status]")) {
      element.classList.remove("pill-status");
    }
  }

  let live = false;
  for (const element of root.querySelectorAll<HTMLElement>("[data-live-metric]")) {
    const name = element.dataset["liveMetric"];
    const value = isMetricName(name) ? metrics[name] : undefined;
    if (value === undefined) continue;
    element.textContent = String(value);
    live = true;
  }
  for (const element of root.querySelectorAll<HTMLElement>("[data-live-rest]")) {
    const name = element.dataset["liveRest"];
    const value = isMetricName(name) ? metrics[name] : undefined;
    if (value === undefined) continue;
    const label = restLabel(value, Number(element.dataset["named"]));
    element.textContent = label;
    element.hidden = label === "";
  }
  for (const element of root.querySelectorAll<SVGGElement>("[data-live-callout]")) {
    const name = element.dataset["liveCallout"];
    const value = isMetricName(name) ? metrics[name] : undefined;
    if (value === undefined) continue;
    const target = boardTarget(value, Number(element.dataset["radius"]));
    const tagX = element.dataset["x"];
    const tagY = element.dataset["y"];
    element
      .querySelector("polyline")
      ?.setAttribute("points", `${tagX},${tagY} ${target.x},${tagY} ${target.x},${target.y}`);
    const dot = element.querySelector("circle");
    dot?.setAttribute("cx", String(target.x));
    dot?.setAttribute("cy", String(target.y));
  }
  if (live) {
    for (const element of root.querySelectorAll("[data-live-updated]")) {
      setTime(element, locale, now);
    }
    for (const element of root.querySelectorAll<HTMLElement>("[data-live-source]")) {
      element.hidden = false;
    }
  }
}

let started = false;

/**
 * Reads the live data of every `[data-live-repository]` root on the page now,
 * then every five minutes while the page is visible.
 */
export function startLivePolling(): void {
  if (started) return;
  const roots = [...document.querySelectorAll<HTMLElement>("[data-live-repository]")];
  if (roots.length === 0) return;
  started = true;
  const locale = document.documentElement.lang as Locale;
  let lastRead = 0;

  const refresh = async () => {
    lastRead = Date.now();
    const repositories = new Map<string, HTMLElement[]>();
    for (const root of roots) {
      const repository = root.dataset["liveRepository"] ?? "";
      repositories.set(repository, [...(repositories.get(repository) ?? []), root]);
    }
    await Promise.all(
      [...repositories].map(async ([repository, group]) => {
        const names = new Set(group.flatMap((root) => [...metricsUsedBy(root)]));
        const snapshot = await readSnapshot(repository, names);
        for (const root of group) applySnapshot(root, snapshot, locale, new Date());
      }),
    );
  };

  const refreshWhenDue = () => {
    if (!document.hidden && Date.now() - lastRead >= pollInterval) void refresh();
  };

  void refresh();
  setInterval(refreshWhenDue, checkInterval);
  document.addEventListener("visibilitychange", refreshWhenDue);
}
