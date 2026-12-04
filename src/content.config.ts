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

export const collections = { profile };
