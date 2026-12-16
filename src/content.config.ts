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
  how: section(
    "how",
    z.object({
      eyebrow,
      heading: text,
      steps: z.array(z.object({ heading: text, text })).length(3),
    }),
  ),
  // The story paragraphs are the Markdown body below the front matter
  about: section(
    "about",
    z.object({
      eyebrow,
      heading: text,
      photoPlaceholder: text,
      photoAlt: text,
      credentialsHeading: text,
      credentials: z.array(text).min(1),
      linkedin: text,
    }),
  ),
  packages: section(
    "packages",
    z.object({
      eyebrow,
      heading: text,
      packages: z.array(z.object({ name: text, price: text, text, cta: text })).length(3),
      note: text,
    }),
  ),
  book: section(
    "book",
    z.object({
      eyebrow,
      heading: text,
      intro: text,
      availability: z.object({ caption: text, daysHeading: text }),
      calendar: z.object({ text, link: text }),
      fallback: z.object({ heading: text, text, cta: text }),
    }),
  ),
  companies: section(
    "companies",
    z.object({ eyebrow, heading: text, text, cta: text, emailSubject: text }),
  ),
  faq: section(
    "faq",
    z.object({
      eyebrow,
      heading: text,
      questions: z.array(z.object({ question: text, answer: text })).min(1),
    }),
  ),
  footer: section(
    "footer",
    z.object({ heading: text, cta: text, linkedin: text, privacy: text, copyright: text }),
  ),
  // The notice itself is the Markdown body below the front matter
  privacy: section("privacy", z.object({ title: text, metaTitle: text })),
  notfound: section(
    "notfound",
    z.object({ heading: text, text, cta: text, metaTitle: text }),
  ),
};
