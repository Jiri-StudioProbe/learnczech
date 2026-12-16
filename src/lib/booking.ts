/**
 * Cal.com inline calendar (F7, F9, F10, booking_completed in F18).
 *
 * The loader below is Cal.com's own embed snippet, copied from the official
 * @calcom/embed-snippet package (v1.3.3), with variable names spelled out.
 * The calls that follow (init, inline, ui, on) use the API declared in
 * @calcom/embed-core v1.5.3. Re-check both against Cal.com's embed docs when
 * upgrading: https://cal.com/help/embedding/adding-embed
 */
import { track } from "./track";

type CalEvent = CustomEvent<{ data: unknown; type: string; namespace: string }>;
type CalFn = ((...args: unknown[]) => void) & {
  loaded?: boolean;
  ns: Record<string, (...args: unknown[]) => void>;
  q: unknown[];
};

declare global {
  interface Window {
    Cal?: CalFn;
  }
}

const NAMESPACE = "taster";
/** If the calendar hasn't said it's ready by now, keep the plain link showing */
const LOAD_TIMEOUT_MS = 15_000;

/* Cal.com embed snippet (from @calcom/embed-snippet) */
function installCalSnippet(embedJsUrl: string): CalFn {
  (function (win: Window & typeof globalThis, scriptUrl: string, initCommand: string) {
    const push = function (api: { q: unknown[] }, args: unknown) {
      api.q.push(args);
    };
    const doc = win.document;
    win.Cal =
      win.Cal ||
      (function (this: unknown) {
        const cal = win.Cal!;
        // eslint-disable-next-line prefer-rest-params
        const args = arguments;
        if (!cal.loaded) {
          cal.ns = {};
          cal.q = cal.q || [];
          doc.head.appendChild(doc.createElement("script")).src = scriptUrl;
          cal.loaded = true;
        }
        if (args[0] === initCommand) {
          const api = function () {
            // eslint-disable-next-line prefer-rest-params
            push(api, arguments);
          } as unknown as CalFn;
          const namespace = args[1];
          api.q = api.q || [];
          if (typeof namespace === "string") {
            cal.ns[namespace] = cal.ns[namespace] || api;
            push(cal.ns[namespace] as unknown as CalFn, args);
            push(cal, ["initNamespace", namespace]);
          } else push(cal, args);
          return;
        }
        push(cal, args);
      } as CalFn);
  })(window, embedJsUrl, "init");
  return window.Cal!;
}
/* end of Cal.com snippet */

export function loadInlineCalendar(container: HTMLElement): void {
  const { calLink, calOrigin, calScript } = container.dataset;
  const target = container.querySelector<HTMLElement>("#cal-inline");
  if (!calLink || !calOrigin || !calScript || !target) return;

  const setState = (state: "loading" | "ready" | "failed") => (container.dataset.state = state);
  setState("loading");

  const brand = getComputedStyle(document.documentElement).getPropertyValue("--color-pine").trim() || "#1f4b3e";

  const Cal = installCalSnippet(calScript);
  Cal("init", NAMESPACE, { origin: calOrigin });
  const cal = Cal.ns[NAMESPACE];

  cal("inline", {
    elementOrSelector: target,
    calLink,
    config: { layout: "month_view", theme: "light" },
  });
  cal("ui", {
    theme: "light",
    layout: "month_view",
    hideEventTypeDetails: false,
    cssVarsPerTheme: { light: { "cal-brand": brand } },
  });

  // F10: if the calendar never reports ready, the plain link stays visible
  const timeout = window.setTimeout(() => {
    if (container.dataset.state === "loading") setState("failed");
  }, LOAD_TIMEOUT_MS);

  cal("on", {
    action: "linkReady",
    callback: () => {
      window.clearTimeout(timeout);
      setState("ready");
    },
  });

  cal("on", {
    action: "linkFailed",
    callback: () => {
      window.clearTimeout(timeout);
      setState("failed");
    },
  });

  // bookingSuccessfulV2 replaces the deprecated bookingSuccessful. Its data
  // includes booking details, which must never reach analytics: no props.
  cal("on", {
    action: "bookingSuccessfulV2",
    callback: (_event: CalEvent) => track("booking_completed"),
  });
}
