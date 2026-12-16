/**
 * All site settings live here. Copy lives in src/content/.
 * Never put phone numbers, addresses, bank details or secrets in this file:
 * the repository is public.
 */
import type { AvailabilityConfig } from "../lib/availability";

export const site = {
  contactEmail: "", // empty = placeholder shown
  linkedinUrl: "", // empty = placeholder shown
  booking: {
    calLink: "", // e.g. "username/taster"; empty = email fallback
    // Only change these for Cal.com's EU instance or a self-hosted Cal.com
    calOrigin: "https://app.cal.com",
    embedScript: "https://app.cal.com/embed/embed.js",
    publicUrl: "https://cal.com", // where the plain booking link points
  },
  availability: {
    sourceTimeZone: "Europe/London",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    start: "08:00",
    end: "12:00",
    displayZones: [
      { label: "UK", timeZone: "Europe/London" },
      { label: "Prague", timeZone: "Europe/Prague" },
      { label: "Athens", timeZone: "Europe/Athens" },
    ],
  } satisfies AvailabilityConfig as AvailabilityConfig,
  analytics: {
    provider: "none" as "none", // v2: "umami"
    siteId: "",
  },
};
