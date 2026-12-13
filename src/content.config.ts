import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import config from "@/config";

export const BLOG_PATH = "src/content/posts";

const posts = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(config.site.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).default(["未分类"]),
      // Public paths and external URLs are not source files for Astro's image loader.
      ogImage: z
        .string()
        .regex(/^(?:\/|https?:\/\/)/i)
        .or(image())
        .optional(),
      ogHighlight: z.string().trim().min(1).optional(),
      related: z
        .object({
          id: z.string().trim().min(1),
          reason: z.string().trim().min(1),
        })
        .optional(),
      series: z
        .object({
          name: z.string().trim().min(1),
          order: z.number().int().positive(),
        })
        .optional(),
      description: z.string(),
      env: z.string().trim().min(1).optional(),
      testedOn: z
        .union([
          z.string().trim().min(1),
          z.date().transform(d => d.toISOString().slice(0, 10)),
        ])
        .optional(),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      hideToc: z.boolean().optional(),
      // An empty value means "not set", so the site timezone applies.
      timezone: z
        .string()
        .optional()
        .transform(tz => tz || undefined),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/pages" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    ogImage: z.string().optional(),
    canonicalURL: z.string().optional(),
  }),
});

export const collections = { posts, pages };
