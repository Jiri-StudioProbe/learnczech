import { site } from "../config/site";

/** mailto: link to the contact address, or null while it isn't set. */
export function mailto(subject?: string): string | null {
  if (!site.contactEmail) return null;
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : "";
  return `mailto:${site.contactEmail}${query}`;
}

export const contactEmail = site.contactEmail || null;
export const linkedinUrl = site.linkedinUrl || null;
