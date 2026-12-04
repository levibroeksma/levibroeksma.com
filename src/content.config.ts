import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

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
    }),
});

export const collections = { profile, about, cv, stack, projects };
