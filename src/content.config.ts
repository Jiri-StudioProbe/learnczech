/**
 * Every file in src/content/ is one section of copy. The schemas below check
 * the files at build time, so a typo shows up as a clear error instead of a
 * broken page.
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const section = <S extends z.ZodType>(name: string, schema: S) =>
  defineCollection({ loader: glob({ pattern: `${name}.md`, base: "./src/content" }), schema });

const text = z.string().trim().min(1);
const eyebrow = z.object({ cs: text, en: text });

export const collections = {
  meta: section("meta", z.object({ title: text, description: text })),
  header: section(
    "header",
    z.object({
      wordmark: text,
      skipLink: text,
      menuButton: text,
      navLabel: text,
      nav: z.array(
        z.object({
          label: text,
          section: z.enum(["who", "how", "about", "packages", "book", "companies", "faq"]),
        }),
      ),
      cta: text,
    }),
  ),
  hero: section(
    "hero",
    z.object({
      eyebrow,
      heading: text,
      lead: text,
      primaryCta: text,
      secondaryCta: text,
      note: text,
    }),
  ),
  who: section(
    "who",
    z.object({
      eyebrow,
      heading: text,
      cards: z.array(z.object({ heading: text, text })).length(3),
    }),
  ),
};
