import { getEntry, type CollectionKey, type CollectionEntry } from "astro:content";

/** Load the copy for one section from src/content/<name>.md. */
export async function getSection<K extends CollectionKey>(name: K): Promise<CollectionEntry<K>["data"]> {
  const entry = await getEntry(name, name);
  if (!entry) throw new Error(`Missing copy file: src/content/${name}.md`);
  return entry.data as CollectionEntry<K>["data"];
}
