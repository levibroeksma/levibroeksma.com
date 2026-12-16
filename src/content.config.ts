import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";
import { liveMetrics, type LiveMetricName } from "@lib/liveData";

const profile = defineCollection({
  loader: file("src/content/profile.json"),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    careerStartYear: z.number().int().min(2000),
    intro: z.string().includes("{years}"),
    heroTags: z.array(z.string()).length(6),
    links: z.object({
      linkedin: z.url(),
      github: z.url(),
    }),
  }),
});

const accentPhrase = z.object({
  lead: z.string(),
  accent: z.string(),
  trail: z.string().optional(),
});

const about = defineCollection({
  loader: file("src/content/about.json"),
  schema: z.object({
    statements: z.array(accentPhrase).min(1),
    intro: z.string(),
    cards: z.array(z.object({ title: accentPhrase, body: z.string() })).length(3),
  }),
});

const yearMonth = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/);

const cv = defineCollection({
  loader: file("src/content/cv.json"),
  schema: z.object({
    roles: z
      .array(
        z.object({
          company: z.string(),
          title: z.string(),
          start: yearMonth,
          end: yearMonth.optional(),
          summary: z.string(),
        }),
      )
      .min(1),
  }),
});

const stack = defineCollection({
  loader: file("src/content/stack.json"),
  schema: z.object({
    heading: accentPhrase,
    intro: z.string(),
    groups: z.array(z.object({ name: z.string(), tools: z.array(z.string()).min(1) })).length(4),
  }),
});

const localized = z.object({ nl: z.string(), en: z.string() });

const projects = defineCollection({
  loader: file("src/content/projects.json"),
  schema: ({ image }) =>
    z.object({
      name: localized,
      context: localized,
      start: yearMonth,
      end: yearMonth.optional(),
      summary: localized,
      cover: image(),
      coverAlt: localized,
      featured: z.boolean(),
      caseStudy: z.boolean().optional(),
    }),
});

const liveMetric = z.enum(Object.keys(liveMetrics) as [LiveMetricName, ...LiveMetricName[]]);

const caseStudyText = z.object({
  tags: z.array(z.string()).min(1),
  intro: z.string(),
  repositoryLabel: z.string(),
  storyLabel: z.string(),
  stats: z
    .array(
      z.object({
        value: z.string(),
        suffix: z.string().optional(),
        label: z.string(),
        live: liveMetric.optional(),
      }),
    )
    .length(4),
  facts: z.array(z.object({ label: z.string(), value: z.string() })).length(4),
  chapters: z
    .array(
      z.object({
        id: z.string(),
        kicker: z.string(),
        heading: accentPhrase,
        paragraphs: z.array(z.string()).min(1),
        quote: z.string().optional(),
        points: z.array(z.string()).optional(),
        diagram: z.object({ file: z.string(), alt: z.string(), caption: z.string() }).optional(),
        pipeline: z
          .object({
            steps: z
              .array(
                z.object({
                  name: z.string(),
                  detail: z.string(),
                  label: z.string(),
                  stored: z.boolean().optional(),
                }),
              )
              .min(2),
            replay: z.string(),
            alt: z.string(),
            caption: z.string(),
            footnote: z.string(),
          })
          .optional(),
      }),
    )
    .length(3),
  screens: z
    .array(
      z.object({
        file: z.string(),
        alt: z.string(),
        focus: z.number().min(0).max(100).optional(),
      }),
    )
    .min(3),
  features: z.object({
    kicker: z.string(),
    heading: accentPhrase,
    items: z
      .array(z.object({ title: accentPhrase, body: z.string(), screen: z.number().int().min(0) }))
      .length(4),
    modes: z.object({
      total: z.number().int().min(1),
      live: liveMetric.optional(),
      title: accentPhrase,
      body: z.string(),
      tags: z.array(z.string()).min(1),
    }),
    extra: z.object({ title: accentPhrase, body: z.string() }),
  }),
  stack: z.object({
    kicker: z.string(),
    heading: accentPhrase,
    paragraphs: z.array(z.string()).min(1),
    layers: z.array(z.object({ name: z.string(), tools: z.string(), role: z.string() })).length(4),
  }),
  roadmap: z.object({
    kicker: z.string(),
    heading: accentPhrase,
    paragraphs: z.array(z.string()).min(1),
    steps: z
      .array(
        z.object({ status: z.string(), title: z.string(), body: z.string(), current: z.boolean() }),
      )
      .min(2),
  }),
  next: z.object({ kicker: z.string(), title: accentPhrase, button: z.string() }),
});

const caseStudies = defineCollection({
  loader: file("src/content/case-studies.json"),
  schema: z.object({
    name: accentPhrase,
    repository: z.url(),
    visual: z.enum(["dartboard"]),
    nl: caseStudyText,
    en: caseStudyText,
  }),
});

export const collections = { profile, about, cv, stack, projects, caseStudies };
