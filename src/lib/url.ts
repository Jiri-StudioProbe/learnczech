/**
 * Base-path helper. Every internal link and asset goes through url(), so the
 * same code works at https://<user>.github.io/<repo>/ and at the domain root.
 *
 *   url("/")          -> "/learnczech/"          (or "/")
 *   url("/privacy/")  -> "/learnczech/privacy/"
 *   url("/#book")     -> "/learnczech/#book"
 */
const base = import.meta.env.BASE_URL.replace(/\/+$/, "");

export function url(path = "/"): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return path; // absolute URL, mailto:, tel:
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${base}${clean}`;
}

/** Link to a home-page section. On the home page itself, a bare fragment. */
export function sectionHref(id: string, onHome: boolean): string {
  return onHome ? `#${id}` : url(`/#${id}`);
}
