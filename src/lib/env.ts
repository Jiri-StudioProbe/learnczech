import { SITE_ENV } from "astro:env/server";

export const siteEnv = SITE_ENV;
export const isProduction = SITE_ENV === "production";
export const isStaging = !isProduction;
