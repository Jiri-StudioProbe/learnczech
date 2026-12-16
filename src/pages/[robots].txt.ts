/**
 * robots.txt, built for production only. On GitHub Pages the site lives in a
 * subfolder, where crawlers never read robots.txt, so staging relies on the
 * noindex tag on every page instead.
 */
import type { APIRoute } from "astro";
import { isProduction } from "../lib/env";
import { url } from "../lib/url";

export function getStaticPaths() {
  return isProduction ? [{ params: { robots: "robots" } }] : [];
}

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(url("/sitemap.xml"), site).href}\n`, {
    headers: { "Content-Type": "text/plain" },
  });
