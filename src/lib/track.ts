/**
 * The one analytics function (F16). Every event goes through track().
 *
 * With no provider configured it does nothing, except log to the console
 * in local development (F17). v2 plugs a provider in here and nowhere else.
 *
 * Never pass personal data (names, emails, booking answers). The allowed
 * props are fixed per event below, and anything else is dropped.
 */
import { site } from "../config/site";

type Props = {
  taster_cta_click: { location: "header" | "hero" | "footer" };
  package_click: { package: "taster" | "single" | "ten" };
  booking_completed: Record<string, never>;
  company_enquiry_click: Record<string, never>;
  email_click: { location: string };
  linkedin_click: Record<string, never>;
};

export type TrackEvent = keyof Props;

const ALLOWED: { [E in TrackEvent]: readonly (keyof Props[E])[] } = {
  taster_cta_click: ["location"],
  package_click: ["package"],
  booking_completed: [],
  company_enquiry_click: [],
  email_click: ["location"],
  linkedin_click: [],
};

const isEvent = (name: string): name is TrackEvent => Object.hasOwn(ALLOWED, name);

export function track<E extends TrackEvent>(event: E, props?: Props[E]): void {
  const safe: Record<string, string> = {};
  for (const key of ALLOWED[event] as string[]) {
    const value = (props as Record<string, unknown> | undefined)?.[key];
    if (typeof value === "string") safe[key] = value;
  }

  switch (site.analytics.provider) {
    case "none":
    default:
      if (import.meta.env.DEV) console.info("[track]", event, safe);
  }
}

/**
 * Sends an event for every click on an element with data-track="<event>".
 * Props come from data-track-<name> attributes, e.g. data-track-location.
 */
export function trackClicks(): void {
  document.addEventListener("click", (event) => {
    const el = (event.target as Element | null)?.closest<HTMLElement>("[data-track]");
    const name = el?.dataset.track;
    if (!el || !name || !isEvent(name)) return;
    const props: Record<string, string> = {};
    for (const [key, value] of Object.entries(el.dataset)) {
      const match = /^track([A-Z]\w*)$/.exec(key);
      if (match && value) props[match[1].toLowerCase()] = value;
    }
    track(name, props as never);
  });
}
