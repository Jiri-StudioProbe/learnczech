# learnczech.co.uk

Website for one-to-one Czech lessons. Built with [Astro](https://astro.build) as plain static files.

> **Status: Milestone 1 of 4** (foundation and look). The header, hero and "Who it's for" section are built. The remaining sections, the placeholder checker, booking, availability and analytics come in Milestones 2 to 3. See the PRD, sections 10 and 11.

The repository is **public**. Never commit phone numbers, home addresses, bank details, API keys or student information. Git history is permanent.

## Run it locally

You need Node.js 22.23.4 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:4321.

| Command | What it does |
|---|---|
| `npm run dev` | Local site that reloads as you edit |
| `npm run build` | Staging build into `dist/` |
| `npm run build:production` | Production build (needs `SITE_URL`, see below) |
| `npm run preview` | Serve the last build locally |
| `npm run check` | Type and content checks |

## Changing the wording

All copy lives in `src/content/`, one file per section (`hero.md`, `who.md` …). You can edit these on GitHub without touching any layout code:

1. Open the file on GitHub and click the pencil icon.
2. Change the text after the colon. Keep the indentation and the `---` lines.
3. Commit. The staging site updates a minute or two later.

If a file is broken (a missing line, wrong indentation), the build stops with a message naming the file and field.

Settings such as the contact email, LinkedIn URL, Cal.com link and teaching hours are in `src/config/site.ts`.

## Look and feel

- Design tokens (colour, type, spacing, radius, motion): `src/styles/tokens.css`
- Fonts: Fraunces (headings) and Inter (body), self-hosted from npm, both with full Czech coverage
- On the staging site, `/design-review/` shows the tokens, the type scale and the Czech test sentence in every weight used. It isn't built in production.

## Environments

Three build-time variables control everything that differs:

| Variable | Staging (GitHub Pages) | Production (learnczech.co.uk) |
|---|---|---|
| `SITE_ENV` | `staging` (default) | `production` |
| `SITE_URL` | `https://<username>.github.io` | `https://learnczech.co.uk` |
| `BASE_PATH` | `/<repo-name>/` | `/` (default) |

Staging pages carry a `noindex, nofollow` tag and a "Review site" bar. Production pages get canonical URLs instead.

Every internal link and asset goes through `url()` in `src/lib/url.ts`, so the same code works under `/learnczech/` and at the domain root.

## Staging on GitHub Pages

`.github/workflows/deploy.yml` builds and deploys on every push to `main`.

One-time setup:

1. Repository **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**.
2. Push to `main` (or run the workflow from the **Actions** tab).
3. The site appears at `https://<username>.github.io/learnczech/`.

## Production build for an ordinary web host

GitHub's terms don't allow Pages as free hosting for an online business, so the live site goes on a normal host.

```bash
SITE_ENV=production SITE_URL=https://learnczech.co.uk BASE_PATH=/ npm run build
```

Upload the contents of `dist/` to the web root of the host. Any host that serves static files works.

## Project structure

```
src/
  config/site.ts        all settings
  content/              all copy, one file per section
  content.config.ts     checks the copy files at build time
  components/           one component per section
  layouts/              page shell (head, staging bar)
  lib/url.ts            base-path helper for internal links
  lib/env.ts            staging / production switch
  styles/tokens.css     design tokens
  pages/                index, design review (staging only)
.github/workflows/deploy.yml
```
