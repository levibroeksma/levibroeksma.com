#!/usr/bin/env node
/**
 * Checks every internal link in the built site (`dist/`). Fails if an `href`
 * or `src` points to a page or file that doesn't exist. External links are
 * skipped so other sites can't break the build (ADR 0010).
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname;
const siteOrigin = "https://levibroeksma.com";

if (!existsSync(dist)) {
  console.error("dist/ not found. Run `pnpm build` first.");
  process.exit(1);
}

/** @param {string} dir @returns {string[]} */
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

/** Resolves a URL path to a file in dist, or null if none exists. @param {string} pathname */
function resolve(pathname) {
  const decoded = decodeURIComponent(pathname);
  const candidates = decoded.endsWith("/")
    ? [join(dist, decoded, "index.html")]
    : [join(dist, decoded), join(dist, `${decoded}.html`), join(dist, decoded, "index.html")];
  return candidates.find((file) => existsSync(file) && statSync(file).isFile()) ?? null;
}

const attribute = /\s(?:href|src)=["']([^"']+)["']/g;
const failures = [];
let checked = 0;

for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, "utf8");
  const pageUrl = new URL(`/${relative(dist, file)}`, siteOrigin);
  for (const [, raw] of html.matchAll(attribute)) {
    if (/^(mailto:|tel:|javascript:|data:|#)/.test(raw)) continue;
    const url = new URL(raw, pageUrl);
    if (url.origin !== siteOrigin) continue;
    checked += 1;
    // The root `/` is answered by the Worker in production, and by
    // dist/index.html locally, so it resolves like any other page.
    if (!resolve(url.pathname)) {
      failures.push(`${relative(dist, file)}: ${raw}`);
    }
  }
}

if (failures.length > 0) {
  console.error(`Broken internal links (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(
  `Checked ${checked} internal links in ${relative(process.cwd(), dist) || "dist"}: all OK.`,
);
