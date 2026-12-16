/**
 * All site settings live here. Copy lives in src/content/.
 * Never put phone numbers, addresses, bank details or secrets in this file:
 * the repository is public.
 */
export const site = {
  contactEmail: "", // empty = placeholder shown
  linkedinUrl: "", // empty = placeholder shown
  booking: {
    calLink: "", // e.g. "username/taster"; empty = email fallback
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
  },
  analytics: {
    provider: "none", // v2: "umami"
    siteId: "",
  },
};
