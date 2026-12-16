# learnczech.co.uk

Website for one-to-one Czech lessons. Built with [Astro](https://astro.build) as plain static files.

> **Status: v1 complete.** The whole site is built, with placeholder content, and reviewable on GitHub Pages. Before it goes live, see [Moving to learnczech.co.uk](#moving-to-learnczechcouk).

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
| `npm run placeholders` | List every fact or piece of copy still to supply |
| `npm test` | Check the time-zone calculations |

## Changing the wording

All copy lives in `src/content/`, one file per section (`hero.md`, `who.md` …). You can edit these on GitHub without touching any layout code:

1. Open the file on GitHub and click the pencil icon.
2. Change the text after the colon. Keep the indentation and the `---` lines.
3. Commit. The staging site updates a minute or two later.

If a file is broken (a missing line, wrong indentation), the build stops with a message naming the file and field.

Copy that comes as running text (the "About" story, the privacy notice) sits below the second `---` line and is ordinary [Markdown](https://commonmark.org/help/): a blank line starts a new paragraph.

Settings such as the contact email, LinkedIn URL, Cal.com link and teaching hours are in `src/config/site.ts`.

## Teaching hours

Set once, in UK time, in `src/config/site.ts` under `availability` (days, `start`, `end`). The table works out Prague and Athens times from their time zones, daylight saving included. Add a zone by adding a line to `displayZones` with an [IANA time zone name](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).

The table is worked out when the site is built. UK, Prague and Athens change their clocks on the same days, so it's always right for them. If you add a zone that changes on other dates (New York, for example), rebuild after each change of clocks.

## Turning on online booking (Cal.com)

1. In Cal.com, create the 30-minute taster event and set its hours, minimum notice and buffer.
2. Copy the event's link: the part after `cal.com/`, for example `jana/taster`.
3. In `src/config/site.ts`, set `calLink: "jana/taster"`.

That's all. The booking section then shows the Cal.com calendar instead of the "email me" panel. The calendar only loads when a visitor scrolls near it. If it can't load (or JavaScript is off), visitors see a plain link to the Cal.com page instead.

For Cal.com's EU service or a self-hosted Cal.com, also change `calOrigin`, `embedScript` and `publicUrl` next to it.

The loader code in `src/lib/booking.ts` is Cal.com's own embed snippet. Check it against [Cal.com's embed docs](https://cal.com/help/embedding/adding-embed) when upgrading.

## Analytics

Every event goes through one function, `track()` in `src/lib/track.ts`. No analytics provider is set (`analytics.provider: "none"`), so nothing is sent anywhere. In local development (`npm run dev`) events are logged to the browser console instead.

| Event | When | Props |
|---|---|---|
| `taster_cta_click` | "Book a free taster" in the header, hero or footer | `location` |
| `package_click` | Any package button | `package`: taster, single, ten |
| `booking_completed` | Cal.com reports a booking (`bookingSuccessfulV2`) | none |
| `company_enquiry_click` | Companies email button | none |
| `email_click` | Any other email link | `location` |
| `linkedin_click` | LinkedIn link | none |

Buttons opt in with `data-track="<event>"` and `data-track-<prop>="<value>"`. `track()` only passes on the props listed above, so personal data (names, emails, booking answers) can't reach analytics.

## Placeholders

A fact that hasn't been supplied yet is written `[[TOKEN]]` in the copy, for example `Hi, I'm [[NAME]]`. On the staging site each one is highlighted in yellow.

```bash
npm run placeholders
```

lists every one left, with its file and line. It also lists:

- `CONTACT_EMAIL` and `LINKEDIN_URL` while they're empty in `src/config/site.ts`. Until then the email and LinkedIn buttons show as inactive placeholders.
- `PHOTO` while there's no `src/assets/teacher.jpg` (`.jpeg`, `.png` and `.webp` also work). Use a photo in natural light, looking at the camera, at least 1200 px wide. The site resizes it.

**A production build stops with this list while anything is left.** Staging builds don't.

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

The build stops if any placeholder is left (see [Placeholders](#placeholders)). Otherwise it writes the finished site to `dist/`, including `sitemap.xml` and `robots.txt`, which production builds add.

Upload the **contents** of `dist/` (not the folder itself) to the web root of the host. Any host that serves static files works. Then:

- Set the host's "not found" page to `/404.html`. Netlify, Cloudflare Pages and GitHub Pages pick it up on their own; on Apache, add `ErrorDocument 404 /404.html` to `.htaccess`.
- Turn on HTTPS. Most hosts do this for you.

## Moving to learnczech.co.uk

Changing the address is a settings change, not a rebuild of the code. Before launch (PRD section 12, "2A"):

1. `npm run placeholders` shows nothing left: real copy, prices, photo, contact email (the mailbox must exist first) and LinkedIn URL.
2. The privacy notice is written in `src/content/privacy.md`, and covers booking data, email and any analytics.
3. The Cal.com taster event exists and `calLink` is set. Make a test booking.
4. The domain points at the new host, and the production build is uploaded.
5. The domain is verified in Google Search Console, and `https://learnczech.co.uk/sitemap.xml` is submitted.
6. GitHub Pages is switched off (Settings → Pages) or kept only for drafts.

## Quality checks

What v1 was checked against (PRD section 10), and how to repeat it:

| Check | Result for v1 | How to repeat |
|---|---|---|
| Lighthouse, mobile | 100 performance, 100 accessibility, 100 best practices; SEO 100 on a production build (staging scores lower because of `noindex`) | Chrome DevTools → Lighthouse → Mobile, on the staging site |
| WCAG 2.2 AA | No axe violations on any page at 360 px and 1280 px, menu open or closed. All keyboard stops visible and never hidden under the header. Text contrast 6.3:1 or higher | [axe DevTools](https://www.deque.com/axe/devtools/) extension, plus a run-through with the Tab key |
| Layout | No sideways scrolling from 320 px to 1440 px | Browser responsive mode |
| Links | No broken links, anchors or assets with `BASE_PATH` `/learnczech/` and `/` | Click through a local build with each setting |
| Time zones | `npm test` | `npm test` |
| Czech text | Every letter in "Příliš žluťoučký kůň úpěl ďábelské ódy" is in each font file; see `/design-review/` on staging | Open `/design-review/` |

Browsers: the site uses only features supported by the last two versions of Chrome, Edge, Firefox and Safari (including iOS). The automated checks ran in Chromium. Look at the staging site in Safari on an iPhone and in Firefox before launch.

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
  lib/placeholders.ts   [[TOKEN]] highlighting
  lib/contact.ts        email and LinkedIn links from the settings
  lib/availability.ts   time-zone calculation
  lib/booking.ts        Cal.com inline embed
  lib/track.ts          analytics wrapper
  styles/tokens.css     design tokens
  pages/                index, privacy, 404; design review (staging only);
                        sitemap.xml and robots.txt (production only)
scripts/check-placeholders.mjs
tests/                  time-zone tests (npm test)
.github/workflows/deploy.yml
```
