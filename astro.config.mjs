// @ts-check
import { defineConfig, envField } from "astro/config";
import { findPlaceholders, formatReport } from "./scripts/check-placeholders.mjs";

/**
 * Three build-time variables control everything that differs between
 * staging (GitHub Pages) and production (learnczech.co.uk). See README.
 */
const SITE_ENV = process.env.SITE_ENV || "staging";
const SITE_URL = process.env.SITE_URL || "http://localhost:4321";
const BASE_PATH = process.env.BASE_PATH || "/";

if (!["staging", "production"].includes(SITE_ENV)) {
  throw new Error(`SITE_ENV must be "staging" or "production", not "${SITE_ENV}".`);
}
if (SITE_ENV === "production" && !process.env.SITE_URL) {
  throw new Error("A production build needs SITE_URL, e.g. SITE_URL=https://learnczech.co.uk");
}

/** Production builds stop if any placeholder is left (PRD section 8). */
/** @type {import("astro").AstroIntegration} */
const placeholderGuard = {
  name: "placeholder-guard",
  hooks: {
    "astro:build:start": ({ logger }) => {
      if (SITE_ENV !== "production") return;
      const found = findPlaceholders();
      if (found.length > 0) {
        logger.error(
          `Production build stopped. Replace every placeholder first.\n\n${formatReport(found)}\n\nRun "npm run placeholders" to see this list again.`,
        );
        process.exit(1);
      }
    },
  },
};

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
  integrations: [placeholderGuard],
  env: {
    schema: {
      SITE_ENV: envField.enum({
        context: "server",
        access: "public",
        values: ["staging", "production"],
        default: "staging",
      }),
    },
  },
});
