# 0005. Generate the CV PDF from the site with Playwright

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

Recruiters often want a PDF to forward. Keeping a separately maintained PDF in sync with the site would be error-prone.

## Decision

Build print-optimised `/nl/cv` and `/en/cv` pages from the same content collections. After `astro build`, a Playwright script prints them to `levi-broeksma-cv-nl.pdf` and `levi-broeksma-cv-en.pdf` in the build output.

## Consequences

- There is one source of truth, and the PDF is always current.
- The build needs a headless browser, so it runs in GitHub Actions (see [0006](0006-ci-cd.md)).
- Print styles become part of the design system.

## Alternatives considered

- **A hand-made PDF:** goes out of date.
- **A JavaScript PDF library such as pdfmake or react-pdf:** duplicates the layout in a second rendering system.
- **Browser print only:** inconsistent results, and no direct download link.
