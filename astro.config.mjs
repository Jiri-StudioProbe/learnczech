// @ts-check
import { defineConfig, envField } from "astro/config";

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

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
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
