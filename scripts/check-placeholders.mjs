#!/usr/bin/env node
/**
 * Lists every fact or piece of copy that still needs real content.
 *
 *   npm run placeholders            list what's left (always exits 0)
 *   npm run placeholders -- --strict  exit 1 if anything is left
 *
 * It finds:
 *   - [[TOKEN]] placeholders in src/content/
 *   - contactEmail and linkedinUrl left empty in src/config/site.ts
 *   - the teacher photo, if src/assets/teacher.(jpg|jpeg|png|webp) is missing
 *
 * A production build runs the same check and stops if anything is found.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const TOKEN_PATTERN = /\[\[([A-Z0-9_]+)\]\]/g;

const root = fileURLToPath(new URL("..", import.meta.url));
const contentDir = join(root, "src/content");
const configFile = join(root, "src/config/site.ts");
const assetsDir = join(root, "src/assets");

/** Settings in site.ts that count as placeholders while empty */
const CONFIG_TOKENS = [
  { key: "contactEmail", token: "CONTACT_EMAIL" },
  { key: "linkedinUrl", token: "LINKEDIN_URL" },
];

const PHOTO_NAMES = ["teacher.jpg", "teacher.jpeg", "teacher.png", "teacher.webp"];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

/** @returns {{ token: string, file: string, line: number }[]} */
export function findPlaceholders() {
  const found = [];

  for (const file of walk(contentDir).filter((f) => /\.(md|mdx|ya?ml|json)$/.test(f)).sort()) {
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((text, i) => {
        for (const match of text.matchAll(TOKEN_PATTERN)) {
          found.push({ token: match[1], file: relative(root, file), line: i + 1 });
        }
      });
  }

  const config = readFileSync(configFile, "utf8").split("\n");
  for (const { key, token } of CONFIG_TOKENS) {
    const index = config.findIndex((text) => new RegExp(`^\\s*${key}\\s*:`).test(text));
    if (index === -1) continue;
    if (new RegExp(`^\\s*${key}\\s*:\\s*(""|''|\`\`)`).test(config[index])) {
      found.push({ token, file: relative(root, configFile), line: index + 1 });
    }
  }

  if (!PHOTO_NAMES.some((name) => existsSync(join(assetsDir, name)))) {
    found.push({ token: "PHOTO", file: "src/assets/teacher.jpg (missing)", line: 0 });
  }

  return found;
}

export function formatReport(found) {
  if (found.length === 0) return "No placeholders left.";
  const unique = new Set(found.map((f) => f.token));
  const width = Math.max(...found.map((f) => f.token.length)) + 6;
  const lines = found.map(({ token, file, line }) => `  ${`[[${token}]]`.padEnd(width)}${file}${line ? `:${line}` : ""}`);
  return [`${unique.size} placeholders still need real content (${found.length} places):`, "", ...lines].join("\n");
}

// Run as a command
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const found = findPlaceholders();
  console.log(formatReport(found));
  if (process.argv.includes("--strict") && found.length > 0) process.exit(1);
}
