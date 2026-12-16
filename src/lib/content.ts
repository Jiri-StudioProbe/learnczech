import { getEntry, type CollectionKey, type CollectionEntry } from "astro:content";
import { markTokensInHtml } from "./placeholders";

async function load<K extends CollectionKey>(name: K) {
  const entry = await getEntry(name, name);
  if (!entry) throw new Error(`Missing copy file: src/content/${name}.md`);
  return entry;
}

/** Load the copy for one section from src/content/<name>.md. */
export async function getSection<K extends CollectionKey>(name: K): Promise<CollectionEntry<K>["data"]> {
  return (await load(name)).data as CollectionEntry<K>["data"];
}

/** The Markdown body of a copy file as HTML, with placeholders highlighted. */
export async function getSectionBody(name: CollectionKey): Promise<string> {
  const entry = await load(name);
  return markTokensInHtml(entry.rendered?.html ?? "");
}
