/**
 * sitemap.xml, built for production only (staging is noindex).
 * Add new pages to PAGES as they're created.
 */
import type { APIRoute } from "astro";
import { isProduction } from "../lib/env";
import { url } from "../lib/url";

const PAGES = ["/", "/privacy/"];

export function getStaticPaths() {
  return isProduction ? [{ params: { sitemap: "sitemap" } }] : [];
}

export const GET: APIRoute = ({ site }) => {
  const entries = PAGES.map((path) => `  <url><loc>${new URL(url(path), site).href}</loc></url>`).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
