import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z as zod } from "astro/zod";

const profile = defineCollection({
  loader: file("src/content/profile.json"),
  schema: zod.object({
    name: zod.string(),
    role: zod.string(),
    careerStartYear: zod.number().int().min(2000),
    links: zod.object({
      linkedin: zod.url(),
      github: zod.url(),
    }),
  }),
});

export const collections = { profile };
