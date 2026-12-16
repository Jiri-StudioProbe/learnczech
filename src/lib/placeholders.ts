/**
 * Placeholders: [[TOKEN]] in the copy marks a fact that still needs
 * supplying. On staging each one is highlighted; a production build fails
 * while any remain (see scripts/check-placeholders.mjs).
 */
const TOKEN = /\[\[([A-Z0-9_]+)\]\]/g;

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const tokenMark = (token: string) => `<mark class="placeholder">[[${token}]]</mark>`;

/** Plain text in, safe HTML out, with every [[TOKEN]] highlighted. */
export function markTokens(text: string): string {
  return escapeHtml(text).replace(TOKEN, (_, token: string) => tokenMark(token));
}

/** Already-rendered HTML (from Markdown) with every [[TOKEN]] highlighted. */
export function markTokensInHtml(html: string): string {
  return html.replace(TOKEN, (_, token: string) => tokenMark(token));
}

export const hasTokens = (text: string) => new RegExp(TOKEN.source).test(text);

/** Strip the brackets for places that can't hold markup (alt text, titles). */
export const plainTokens = (text: string) => text.replace(TOKEN, (_, token: string) => token);
