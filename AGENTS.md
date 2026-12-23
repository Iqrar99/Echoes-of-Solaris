# AGENTS.md

Rules for anyone, human or AI agent, working in this repository. This file is the single source of truth;
`CLAUDE.md` and other tool-specific files point here instead of repeating it.

Echoes of Solaris is an unofficial, Indonesian-language lore site for **Wuthering Waves**: character backstories, the
Main Story and Companion Quests, with audio summaries, reading progress and search. The full design lives in the
technical specification (kept outside the repo); section numbers like "spec §48" in code comments refer to it.

## Commands

Node.js 22.12+ (`.nvmrc`) and **npm** only. Do not add another package manager or lockfile.

```sh
npm install
npm run dev            # dev server at http://localhost:4321, drafts visible
npm run lint           # ESLint (TypeScript, Astro, jsx-a11y)
npm run format         # Prettier write; format:check to verify
npm run check          # astro check (types + content schemas) and Worker typecheck
npm test               # Vitest, tests/unit
npm run build:strict   # astro build that also fails on logged errors (broken content references)
npm run validate       # everything CI runs, in CI order
```

Before you call work done, run `npm run validate` (or at least the steps your change touches) and make sure it passes.
CI (`.github/workflows/ci.yml`) runs lint, format check, check, tests and `build:strict` on every push and PR.

## Project principles (spec §60)

- **Static-first.** Prefer build-time generation over runtime rendering. `output: 'static'` stays.
- **Content is the source of truth.** Lore lives in MDX/YAML in Git, never in a database or CMS.
- **Minimal backend.** The Worker and Pages Functions exist only for shared state or secrets
  (reactions; error reports in `functions/api/report.ts`). D1 holds reaction counts
  only, never lore.
- **Progressive enhancement.** Pages must be readable with JavaScript disabled. Client JS is only for the audio player,
  reading progress, search, reactions, the report form and light animation.
- **Mobile-first, performance before decoration.** Effects never cost reading performance.
- **Extensible, not over-engineered.** Do not build features listed as non-goals (spec §3): accounts, profiles,
  comments, user-generated content, multilingual content, audio downloads, a CMS dashboard, a database for lore.
- **Validate at build time.** Invalid content must fail the build, not render a broken page.

## Project structure

```text
content/                              lore content (source of truth)
  characters/<slug>.mdx
  main-story/<chapter>/chapter.yaml   chapter landing-page metadata, one per chapter folder
  main-story/<chapter>/act-NN.mdx     one MDX per Act
  companion-quests/<slug>.mdx
src/
  content.config.ts                   collection definitions
  content/schemas.ts, ids.ts          shared frontmatter schema and slug/id rules
  components/{audio,cards,navigation,progress,ui}/
  layouts/  pages/  styles/  data/
  lib/                                framework-free logic (unit-tested)
functions/audio/                      Pages Function: same-origin audio from R2
workers/api/                          Cloudflare Worker, wrangler.jsonc, D1 migrations
tests/unit/                           Vitest
scripts/                              build tooling (build-strict.mjs)
public/                               static files served as-is
```

Import from `src` with the `@/` alias (`@/content/schemas`). Keep logic that does not need Astro in `src/lib/` so it can
be unit-tested.

### Code knowledge graph (graphify)

Maintainers may have a local [graphify](https://github.com/Graphify-Labs/graphify) graph in `graphify-out/`
(gitignored; `.graphifyignore` leaves out agent tooling). It is built from code only, parsed locally with no LLM or API
key: `graphify extract . --code-only`, then `graphify cluster-only .` for `GRAPH_REPORT.md`.

- When `graphify-out/graph.json` exists, use it before your first grep or source-file read for a codebase question,
  and tell subagents that explore code to do the same. Structural lookups print `file:line`: `graphify def NAME`,
  `graphify callers NAME` (`--depth 3` for callers of callers), `graphify callees NAME`, `graphify chain FROM TO`,
  `graphify importers FILE`, `graphify tests NAME`, `graphify outline FILE`. Use `graphify query "<question>"` for how
  a feature spans files, `graphify path "<A>" "<B>"` and `graphify explain "<concept>"` for relationships. Then read
  only the lines they point to.
- `GRAPH_REPORT.md` is for broad architecture review, when the commands above do not surface enough.
- After changing code, run `graphify update .` (AST only, no API cost). Lore in `content/` is not in the graph; read
  it directly.

## Content rules

Every entry is validated by the schemas in `src/content.config.ts` and `src/content/schemas.ts`. When adding or editing
content:

- **Required frontmatter:** `type`, `name`, `slug`, `status`, `lastUpdated`. Optional shared fields: `introduction`,
  `portrait`, `cover`, `relatedCharacters`. Acts and Companion Quests take one `audio` with `audioDuration`
  (`m:ss` or `h:mm:ss`, shown in homepage schedules).
- **Resonator audio has two modes:** `audioSummary` / `audioSummaryDuration` (Rangkuman, the default) and
  `audioDetail` / `audioDetailDuration` (Pembahasan Mendalam). Either may be missing; the page marks it "Segera".
  A plain `audio` on a Resonator fails the build.
- **Quote frontmatter text that contains `: `** (or starts with a YAML symbol such as `*`, `&`, `[`, `{`, `#`, `@`):
  `name: "Yangyang: Xuanling"`. Unquoted, it is invalid YAML and breaks the build.
  `tests/unit/frontmatter-yaml.test.ts` reports the file and line.
- **Acts use `title` instead of `name`:** the story title, shown as the Act page heading (quote it when it contains
  `: `). Optional `originalTitle` holds the English in-game title shown under it.
- **`introduction` supports `*italic*`** for in-game terms (`*Reverberation*`); it is the only Markdown allowed in
  frontmatter text. Meta descriptions get the plain text.
- **Annotations:** `[base]^(annotation)` puts a small note above a word, rendered as `<ruby>`
  (`[*Sentinel*]^(Oracle Engine)`). It works in story text, headings, tables, `introduction` and an Act's `title`.
  Tables of contents and anchors use the base words only; tab titles, cards and search spell it out as
  "Sentinel (Oracle Engine)". Do not use `{...}` for this: MDX reads braces as JavaScript.
- **`releaseVersion`** (characters only, optional) is the game version the Resonator was first playable in, quoted
  (`releaseVersion: "2.6"`). The Resonator index sorts newest version first by default, ties A-Z; while every
  entry shares one version it has no version sort and falls back to A-Z.
- **`spoiler`** (characters only, default `false`): set `true` to show the "Mengandung spoiler" chip on the Resonator
  page and the homepage. Main Story and Companion Quest entries always carry the chip.
- **Multiline `introduction`:** write it as a `|-` block scalar; each line renders as a line break (no paragraph gap)
  on the character page and homepage. Leading/trailing whitespace is trimmed by the schema. Cards and search results
  show it on one line.
- **`type`** is fixed per collection: `character`, `chapter` (in `chapter.yaml`), `act`, `companion-quest`.
- **`slug` must equal the file name** without extension, or the **chapter folder name** for `chapter.yaml`. It is
  kebab-case (`a-z`, `0-9`, `-`). `slugId` in `src/content/ids.ts` fails the build on any mismatch, which also prevents
  duplicate slugs. Never work around this check; rename the file or fix the slug.
- **Every Main Story chapter folder needs a `chapter.yaml`** with `order` and `description`. Acts are `act-NN.mdx`
  files inside it, each with its own `order`. An interlude between Acts is `interlude.mdx` (or `interlude-NN.mdx`)
  with `type: act` and `kind: interlude`: it takes its place by `order` but gets no Act number, so later Acts keep
  their in-game numbers. A chapter's Prologue works the same way: `prologue.mdx` with `type: act` and
  `kind: prologue`, given the lowest `order` in its chapter so it comes first. A Segue is `segue.mdx` (or
  `segue-NN.mdx`) with `type: act` and `kind: segue`, placed by `order` and unnumbered like an interlude.
- **Ordering comes from `order`, never from file names.** Chapters are ordered by `order` in `chapter.yaml`, Acts by
  `order` within their chapter. Next/Previous navigation crosses chapter boundaries automatically.
- **References use slugs.** A Companion Quest's `character` must name an existing character slug; an unknown one fails
  `build:strict`. `relatedCharacters` may also name a Resonator whose page is not written yet: `build:strict` reports
  it as a warning, and the link appears once the page exists. Never delete such placeholder slugs. Link between
  content through validated slugs, not hand-written URLs.
- **Status** is `draft` or `published`. Drafts render in `npm run dev` only and must never reach production pages,
  navigation, the sitemap or the search index. Use `isVisible` / `includeDrafts` from `src/lib/content/status.ts` when
  listing content.
- **`lastUpdated`** is a `YYYY-MM-DD` date. Update it whenever the content of an entry meaningfully changes.
- **Assets** are root-relative paths (`/images/...`) or `https://` URLs (R2). Large media belongs on R2, not in the
  repo.
- **Resonator covers** are the exception: the files live in `src/assets/images/resonators/<slug>-cover.webp` (not
  `public/`) so astro:assets builds a srcset, but frontmatter still writes `cover: /images/resonators/<slug>-cover.webp`.
  `coverAsset` in `src/data/covers.ts` maps the path to the file; the OG card reads it from `src/assets` too.
- **Act pictures** (Main Story index) are matched by path, without frontmatter:
  `src/assets/images/main-story/<chapter>/<act-file>.webp` (`chapter-01/act-01.webp`, `chapter-01/interlude.webp`).
  `.avif` works too. Use the original 512×288 in-game picture, never an upscaled one. An Act without a file shows no
  picture; `tests/unit/act-images.test.ts` fails on a name that matches no Act.
- **Audio is `.m4a` only and named by its R2 object key** (`audioSummary: jiyan.m4a`), never the full bucket URL. The
  site prefixes `PUBLIC_R2_URL` (`audioUrl` in `src/lib/url.ts`); unset, it falls back to `public/audio/`. The key
  matches the file's path under `audio-out/` from `npm run audio:compress`. Production sets `PUBLIC_R2_URL=/audio`:
  the Pages Function `functions/audio/[[path]].ts` streams the bucket (binding `AUDIO_BUCKET`) from the site's own
  origin, because some Indonesian networks refuse `*.r2.dev`. Do not point audio back at r2.dev.
- **Character stories share one body format.** Copy `templates/character.mdx` (outside `content/`, so it never
  reaches the site) to `content/characters/<slug>.mdx`. `tests/unit/character-format.test.ts` checks every character
  file against `src/lib/content/character-format.ts`: required sections in order, `##`/`###` only, fixed table
  headers, no `---`; template placeholders fail only once an entry is `published`.
- **Favourite item images** are optional: begin the "Nama Barang" cell with an empty-alt Markdown image
  (`| ![](/images/items/<slug>-<item>.webp) _Nama Barang_ |`); the name beside it is the text alternative. Image
  paths must be root-relative or `https://`, or the format test fails.
- **MDX is trusted but restrained.** Avoid raw HTML in MDX unless it is deliberately controlled (spec §53).
- Changing a schema means updating the existing content, the sample entries and the tests in the same change.

## Language

- **Site content and UI copy are Indonesian** (`<html lang="id">`, locale `id_ID`). This includes visible labels,
  `aria-label`s, alt text and user-facing validation messages (the schema error messages are in Indonesian).
- **Code, identifiers, code comments, commit messages and developer docs are English.**
- Keep game terms (character names, place names, in-game terminology) as they appear in the game.
- Call playable characters **Resonator** in UI copy ("Daftar Resonator"), not "karakter". Pages live under
  `/resonators` (`public/_redirects` sends old `/characters` URLs there); the content folder and collection stay
  `characters`. The "Kisah Karakter" body heading is still the content-format section name.
- The site presents unofficial translations/summaries. Never present it as an official Wuthering Waves service, and keep
  the unofficial / not-affiliated / rights-holder attribution where pages show lore (spec §14).

## Code conventions

- **TypeScript strictest** (`astro/tsconfigs/strictest`). TypeScript is pinned to `~6.0` because `astro check` and
  `typescript-eslint` do not support TS 7 yet; do not bump it without checking both.
- **Prettier** decides formatting: single quotes, `printWidth` 120, Tailwind class sorting. Do not hand-format against
  it; run `npm run format`.
- **Tailwind v4, CSS-first.** Design tokens live in `src/styles/global.css` (`@theme`). There is no
  `tailwind.config.*`; do not add one.
- Match the surrounding code's comment density and style. Comments explain _why_; cite the spec section when a rule
  comes from it.
- **Accessibility is required** (spec §43): semantic HTML, a correct heading hierarchy, keyboard support, visible focus,
  labelled controls, sufficient contrast, meaningful alt text (empty alt for decorative images), and
  `prefers-reduced-motion` respected by every animation. ESLint's a11y rules must pass.
- **Hidden must mean gone.** A closed or hidden control (popover, dialog, menu, floating button) must leave the
  layout or stop taking input: `display: none`, `hidden`, `inert` or `pointer-events: none`. `opacity: 0` or
  `visibility` transitions alone leave an invisible box that catches taps and swipes. Never put a bare display utility
  (`flex`, `grid`, `block`) on a `[popover]` or `<dialog>`: it beats the browser's `display: none` for the closed
  state, so use `hidden open:flex` (`tests/unit/popover-display.test.ts`). Check new show/hide UI on mobile with
  `document.elementFromPoint` while it is closed.
- Browser state (reading progress, last visited, preferences) goes in `localStorage`; never store anything sensitive.
- Add or update Vitest tests in `tests/unit/` for logic in `src/lib/` and `src/content/`.

## Worker and security

- The Worker in `workers/api/` and the Pages Function in `functions/` are typechecked by `npm run check`
  (`tsc -p workers/api`, `tsc -p functions`), separately from the site.
- Secrets (`TURNSTILE_SECRET_KEY`, `DISCORD_FEEDBACK_WEBHOOK`, `GITHUB_TOKEN`) stay server-side in Worker or Pages
  secrets. Never
  commit them, put them in client code, or add real values to `.env.example`.
- Validate all API input, verify Turnstile tokens server-side, rate-limit public endpoints, and sanitize report text.
- D1 schema changes go in a new numbered file in `workers/api/migrations/`; never edit an applied migration.
- Avoid third-party scripts unless the spec calls for them.
- Security and cache headers are generated at build into `dist/_headers` (`src/lib/security-headers.ts`); the CSP
  takes the R2 host from `PUBLIC_R2_URL`. Scripts must stay same-origin files (`vite.build.assetsInlineLimit: 0`): do
  not add inline `<script>` code or new script hosts without updating the CSP.

## SEO

- `Seo.astro` sets title, description, canonical, Open Graph/Twitter cards and JSON-LD for every page. Story pages
  pass `breadcrumbs` and `article`; audio becomes an `AudioObject` only when the entry has a file.
- Link-preview images are always 1200×630, generated at build from the text-only base `src/assets/og/base.png`:
  `/og/default.png` (`src/pages/og/default.png.ts`, Abby set on the right) or a per-Resonator card
  (`src/pages/og/resonators/[slug].jpg.ts`, the cover set on the right).
- `build:strict` runs `scripts/check-seo.mjs` after the build: missing titles or descriptions, relative canonical or
  og:image, invalid JSON-LD, and duplicate titles or canonicals among indexable pages fail it.

## Git and deployment

- **Cloudflare Pages deploys from Git.** The Pages project is connected to GitHub: every push to `main` builds and
  deploys production (`npm run build:strict`, output `dist`), and other branches get preview deployments. A merge to
  `main` is a release, so only merge work that passes `npm run validate`.
- **Branches:** all work goes through `dev`: branch from `dev` and open the pull request against `dev`; the owner merges
  `dev` into `main` when ready. Only the repository owner may send a small change straight to `main` (on a branch with a
  pull request against `main`). Keep each PR focused on one change.
- GitHub Actions CI only validates; do not add a deploy workflow (Pages builds the site itself).
- Do not commit `dist/`, `.astro/`, `node_modules/`, `.env` or media that belongs on R2.
