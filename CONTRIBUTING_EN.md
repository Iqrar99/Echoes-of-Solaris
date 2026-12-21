<p align="center">
  <a href="CONTRIBUTING.md">Bahasa Indonesia</a> · <strong>English</strong>
</p>

# Contributing Guide

Thank you for your interest in contributing to Echoes of Solaris. This guide covers local setup, content rules,
translation guidelines and the pull request workflow. The full rules, which take precedence, are in
[AGENTS.md](AGENTS.md); where the two differ, AGENTS.md applies.

## Contents

- [Ways to contribute](#ways-to-contribute)
- [Local setup](#local-setup)
- [Project and content structure](#project-and-content-structure)
- [Translation and lore content guidelines](#translation-and-lore-content-guidelines)
- [Reporting errors](#reporting-errors)
- [Branch and pull request workflow](#branch-and-pull-request-workflow)
- [Code style](#code-style)
- [License and affiliation](#license-and-affiliation)

## Ways to contribute

- **Small fixes** (typos, wrong translations, broken links): use the "Lapor kesalahan" button on the site, or send a
  pull request directly.
- **New content** (Resonators, Acts, Companion Quests): follow the content rules and translation guidelines below.
- **Code improvements**: for larger changes, open an issue first so the direction can be discussed.

The project deliberately does not build these features: accounts, profiles, comments, user-generated content,
multilingual content, audio downloads, a CMS dashboard or a database for lore. Pull requests that add them will not be
accepted.

## Local setup

Prerequisites:

- Node.js 22.12 or newer (see `.nvmrc`).
- **npm** only. Do not add another package manager or lockfile.

Steps:

```sh
git clone https://github.com/Iqrar99/Echoes-of-Solaris.git
cd Echoes-of-Solaris
git checkout dev
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:4321. Entries with `status: draft` are visible in the dev server only.

About `.env`:

- `SITE_URL` is used for canonical URLs, Open Graph and the sitemap.
- `PUBLIC_R2_URL` points at the audio location. Unset, audio loads from `public/audio/` (local only).
- `PUBLIC_TURNSTILE_SITE_KEY` in `.env.example` is Cloudflare's test key, which always passes, so the "Lapor kesalahan"
  dialog works locally.
- Server secrets (`TURNSTILE_SECRET_KEY`, `DISCORD_FEEDBACK_WEBHOOK`) are not read from `.env`. Never commit real
  secret values.

Common scripts:

| Script                 | What it does                                                               |
| ---------------------- | -------------------------------------------------------------------------- |
| `npm run dev`          | Dev server at http://localhost:4321, drafts visible                        |
| `npm run lint`         | ESLint (TypeScript, Astro, jsx-a11y); `npm run lint:fix` fixes what it can |
| `npm run format`       | Format with Prettier; `npm run format:check` only verifies                 |
| `npm run check`        | `astro check` (types + content schemas) and Worker typecheck               |
| `npm test`             | Vitest unit tests in `tests/unit`                                          |
| `npm run build:strict` | Build that also fails on broken content references                         |
| `npm run validate`     | Every CI step, in order                                                    |

## Project and content structure

```text
content/                              lore content (source of truth)
  characters/<slug>.mdx
  main-story/<chapter>/chapter.yaml   chapter metadata, one per chapter folder
  main-story/<chapter>/act-NN.mdx     one MDX per Act
  companion-quests/<slug>.mdx
src/                                  components, layouts, pages, styles, logic (src/lib/)
functions/                            Pages Functions (audio, error reports)
workers/api/                          Cloudflare Worker and D1 migrations
tests/unit/                           Vitest
templates/                            starting files for new content (never published)
```

Every entry is validated by the schemas in `src/content.config.ts` and `src/content/schemas.ts`. Invalid content fails
the build.

### Slug rules

- `slug` must equal the file name without extension, or the **chapter folder name** for `chapter.yaml`.
- Slugs are kebab-case (`a-z`, `0-9`, `-`). A mismatch fails the build; rename the file or fix the slug, never work
  around the check.
- References between content use slugs, not hand-written URLs. A Companion Quest's `character` must name an existing
  Resonator slug. `relatedCharacters` may name a Resonator whose page is not written yet; `build:strict` only warns.
  Never delete such slugs.

### Ordering rules

- Order always comes from `order`, never from file names.
- Chapters are ordered by `order` in `chapter.yaml`; Acts by `order` within their chapter. Next/Previous navigation
  crosses chapter boundaries automatically.
- Every Main Story chapter folder needs a `chapter.yaml` with `order` and `description`.
- An Interlude (`interlude.mdx`), Prologue (`prologue.mdx`) or Segue (`segue.mdx`) is `type: act` with the matching
  `kind`. Each takes its place by `order` but gets no Act number, so later Acts keep their in-game numbers. A Prologue
  gets the lowest `order` in its chapter.

### Frontmatter

- Required: `type`, `name`, `slug`, `status`, `lastUpdated`. Acts use `title` instead of `name`.
- `type` is fixed per collection: `character`, `chapter`, `act`, `companion-quest`.
- `status` is `draft` or `published`. Write as `draft` and switch to `published` when the entry is ready. Drafts never
  reach production pages, navigation, the sitemap or the search index.
- `lastUpdated` is a `YYYY-MM-DD` date. Update it whenever the entry's content meaningfully changes.
- Quote text that contains `: ` or starts with a YAML symbol: `name: "Yangyang: Xuanling"`.
- Assets are root-relative paths (`/images/...`) or `https://` URLs. Large media belongs on R2, not in the repository.

### Resonator pages

Copy `templates/character.mdx` to `content/characters/<slug>.mdx` and fill every section.
`tests/unit/character-format.test.ts` checks the section order, headings (`##`/`###` only) and table headers; template
placeholders fail only once the entry is `published`.

## Translation and lore content guidelines

- **Source:** translate from the official English game text. Do not add theories, speculation or anything not in the
  game.
- **Language:** use formal, standard Indonesian (_bahasa Indonesia baku_) for all site and UI text, including
  `aria-label`s and alt text.
- **Game terms:** character names, place names and in-game terminology stay as they appear in the game. Call playable
  characters **Resonator**, not "karakter".
- **Game terms in `introduction`:** may be italicised with `*italic*` (`*Reverberation*`). This is the only Markdown
  allowed in frontmatter.
- **Annotations:** `[base]^(annotation)` puts a small note above a word (`[*Sentinel*]^(Oracle Engine)`). Do not use
  `{...}`, because MDX reads braces as JavaScript.
- **Spoilers:** Main Story and Companion Quest pages always carry a spoiler chip. For a Resonator, set
  `spoiler: true` when the page contains spoilers.
- **Unofficial:** the site presents unofficial translations and summaries. Never present it as an official Wuthering
  Waves service, and do not remove the unofficial / not-affiliated attribution on lore pages.
- **MDX:** avoid raw HTML in MDX unless it is deliberately controlled.

## Reporting errors

The easiest way is the **"Lapor kesalahan"** (report a mistake) feature on the site. The link is on every Act and
Resonator page, and in the footer. Pick a category, describe the mistake and optionally leave a contact; the page title
and path are filled in automatically. Without JavaScript the link opens an email to the site address.

For code issues or feature suggestions, open a GitHub issue.

## Branch and pull request workflow

- `main` is production. Every push to `main` builds and deploys the site through Cloudflare Pages. Never open a pull
  request straight to `main`.
- `dev` is the working branch. Branch from `dev` and target your pull request at `dev`. The maintainer merges `dev`
  into `main` when a release is ready. Only the repository owner may send small changes straight to `main`.
- Branches other than `main` get preview deployments.
- Keep each pull request focused on one change.

Before opening a pull request, run:

```sh
npm run validate
```

It runs lint, the format check, `check`, tests and `build:strict`, exactly like CI (`.github/workflows/ci.yml`). Fix
failures instead of skipping them. Use `npm run format` for formatting and `npm run lint:fix` for auto-fixable lint
errors.

Do not commit `dist/`, `.astro/`, `node_modules/`, `.env` or media that belongs on R2.

## Code style

- **TypeScript strictest** (`astro/tsconfigs/strictest`).
- **Prettier** decides formatting: single quotes, `printWidth` 120, Tailwind class sorting. Do not hand-format against
  it; run `npm run format`.
- **Tailwind v4, CSS-first.** Design tokens live in `src/styles/global.css` (`@theme`). Do not add a
  `tailwind.config.*`.
- Import from `src` with the `@/` alias (`@/content/schemas`). Logic that does not need Astro goes in `src/lib/` with
  unit tests in `tests/unit/`.
- **Language:** code, identifiers, code comments and commit messages are in English. Site and UI text is in Indonesian.
- **Accessibility is required:** semantic HTML, a correct heading hierarchy, keyboard support, visible focus, labelled
  controls, sufficient contrast, meaningful alt text, and every animation respects `prefers-reduced-motion`.
- **Progressive enhancement:** pages must stay readable without JavaScript.
- A schema change must update the existing content, sample entries and tests in the same change.
- Avoid third-party scripts. Scripts must be same-origin files; do not add inline `<script>` code.

## License and affiliation

This repository is licensed under the [Apache License 2.0](LICENSE). By submitting a contribution you agree that it is
licensed under the same license.

Echoes of Solaris is an unofficial fan project and is not affiliated with Kuro Games. Wuthering Waves, its characters,
story and related assets belong to their rights holders.
