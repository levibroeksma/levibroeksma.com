// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://levibroeksma.com",
  output: "static",
  trailingSlash: "always",
  build: {
    // Keep file names as authored: `404.astro` becomes `404.html`, which
    // Cloudflare serves as the 404 page for its directory. Pages are written
    // as `<name>/index.astro` so every URL ends with a slash.
    format: "preserve",
  },
  i18n: {
    locales: ["nl", "en"],
    defaultLocale: "nl",
    routing: {
      // Both languages are prefixed: /nl/ and /en/ (ADR 0003).
      prefixDefaultLocale: true,
      // `/` is handled by src/pages/index.astro, not by Astro's i18n redirect.
      redirectToDefaultLocale: false,
    },
  },
});
