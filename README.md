<p align="center">
  <a href="https://echoes-of-solaris.pages.dev">
    <img src="public/favicon.svg" alt="Logo Echoes of Solaris" width="96" height="96" />
  </a>
</p>

<h1 align="center">Echoes of Solaris</h1>

<p align="center">
  Situs lore <strong>Wuthering Waves</strong> berbahasa Indonesia: latar belakang Resonator, Main Story, dan Companion
  Quest, dengan ringkasan audio, progres membaca, dan pencarian.
</p>

<p align="center">
  <a href="https://echoes-of-solaris.pages.dev"><img alt="Situs" src="https://img.shields.io/badge/situs-echoes--of--solaris.pages.dev-f5c542?style=flat-square&labelColor=111319" /></a>
  <a href="https://github.com/Iqrar99/Echoes-of-Solaris/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/Iqrar99/Echoes-of-Solaris/ci.yml?branch=main&style=flat-square&label=CI&labelColor=111319" /></a>
  <a href="LICENSE"><img alt="Lisensi Apache 2.0" src="https://img.shields.io/github/license/Iqrar99/Echoes-of-Solaris?style=flat-square&labelColor=111319&color=b48cf2" /></a>
  <a href="https://discord.gg/wwi"><img alt="Discord WWI" src="https://img.shields.io/badge/Discord-WWI-5865F2?style=flat-square&logo=discord&logoColor=white&labelColor=111319" /></a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-BC52EE?style=flat-square&logo=astro&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="MDX" src="https://img.shields.io/badge/MDX-1B1F24?style=flat-square&logo=mdx&logoColor=white" />
  <img alt="Cloudflare Pages" src="https://img.shields.io/badge/Cloudflare_Pages-F38020?style=flat-square&logo=cloudflarepages&logoColor=white" />
</p>

> Situs penggemar tidak resmi. Wuthering Waves dan seluruh kekayaan intelektual terkait adalah milik pemegang haknya.

## Stack

| Area           | Choice                                                         |
| -------------- | -------------------------------------------------------------- |
| Site generator | [Astro](https://astro.build) (static output)                   |
| Language       | TypeScript (strictest)                                         |
| Styling        | Tailwind CSS v4 (+ typography plugin), tokens in `src/styles/` |
| Content        | MDX in Git, validated with Astro content collections           |
| Hosting        | Cloudflare Pages (Git integration, deploys from `main`)        |
| Media          | Cloudflare R2 (audio `.m4a`, large images)                     |
| API            | Worker in `workers/api` (reactions), Pages Functions (reports) |
| Database       | Cloudflare D1 (reaction counts only, never lore content)       |
| Bot protection | Cloudflare Turnstile                                           |
| Quality        | ESLint, Prettier, `astro check`, Vitest, GitHub Actions CI     |

## Getting started

Requires Node.js 22.12 or newer (see `.nvmrc`).

```sh
npm install
npm run dev        # http://localhost:4321
```

| Script                   | What it does                                                              |
| ------------------------ | ------------------------------------------------------------------------- |
| `npm run dev`            | Dev server. Draft content is visible here.                                |
| `npm run build`          | Static build into `dist/`.                                                |
| `npm run build:strict`   | Build that also fails on content errors Astro only logs (broken refs)     |
| `npm run check`          | `astro check` (types + content schemas) and Worker typecheck              |
| `npm run lint`           | ESLint, including Astro and accessibility rules                           |
| `npm run format`         | Prettier (Astro + Tailwind class sorting)                                 |
| `npm test`               | Vitest unit tests in `tests/unit`                                         |
| `npm run validate`       | Everything CI runs, in order                                              |
| `npm run audio:compress` | Compress NotebookLM audio from `audio-src/` into `audio-out/` (see Audio) |

Set `SITE_URL` (see `.env.example`) for canonical URLs, Open Graph and the sitemap, and `PUBLIC_R2_URL` for the
audio bucket (see Audio).

## Project structure

```text
content/                   MDX + YAML lore content (source of truth)
  characters/<slug>.mdx
  main-story/<chapter>/chapter.yaml   chapter landing-page metadata
  main-story/<chapter>/act-NN.mdx     one MDX per Act
  companion-quests/<slug>.mdx
public/                    static files served as-is
src/
  content.config.ts        collection definitions
  content/                 shared schemas and id rules
  components/              audio, cards, navigation, progress, ui
  layouts/                 page layouts
  lib/                     framework-free logic (navigation, status, ...)
  data/                    site metadata and navigation config
  pages/                   routes
  styles/                  Tailwind entry and design tokens
workers/api/               Cloudflare Worker, wrangler config, D1 migrations
tests/unit/                Vitest
scripts/                   build and audio tooling
templates/                 starting files for new content (never published)
```

## Development workflow

1. `npm install`, then `npm run dev` and open http://localhost:4321. Drafts are visible in dev only.
2. Make the change on a branch.
3. Before committing, run `npm run validate` (lint, format check, `check`, tests, `build:strict`). It is exactly what CI
   runs. Use `npm run format` to fix formatting and `npm run lint:fix` for auto-fixable lint errors.
4. Open a pull request against `main` (or `dev` for larger batches of work). Merging into `main` deploys production.

## Adding content

Lore lives in `content/` and is validated at build time; invalid content fails the build. The full rules are in
`AGENTS.md`.

- **Characters:** copy `templates/character.mdx` to `content/characters/<slug>.mdx`, set `slug` to the file name and
  fill every section. `tests/unit/character-format.test.ts` checks the section order and table headers; template
  placeholders fail once the entry is `published`.
- **Main Story:** each chapter is a folder `content/main-story/<chapter>/` with a `chapter.yaml` (`order`,
  `description`, `slug` equal to the folder name). Acts are `act-NN.mdx` files in that folder, each with its own
  `order`. Ordering comes from `order`, not file names, and Next/Previous crosses chapter boundaries.
- **Companion Quests:** `content/companion-quests/<slug>.mdx`, with `character` set to an existing character slug.
- **Shared frontmatter:** `type`, `name`, `slug`, `status` (`draft` | `published`) and `lastUpdated` (`YYYY-MM-DD`,
  bump it on meaningful edits). `character` must name an existing character slug, or `build:strict` fails.
  `relatedCharacters` may name a Resonator without a page yet; `build:strict` only warns about those.
- **Drafts:** keep `status: draft` while writing. Drafts render in `npm run dev` only and never reach production pages,
  navigation, the sitemap or search. Switch to `published` when the entry is ready.
- **Assets:** root-relative paths (`/images/...`) or `https://` URLs (R2). Large media belongs on R2, not in the repo.

## Audio

Audio summaries are NotebookLM exports, served from R2 as `.m4a`. Compress them before uploading:

1. Put the NotebookLM export in `audio-src/` (subfolders are fine, e.g. `audio-src/characters/jiyan.m4a`). Both
   `audio-src/` and `audio-out/` are git-ignored.
2. Run `npm run audio:compress`. It encodes every file to mono AAC at 48 kbps (`.m4a`, fast-start) in `audio-out/`,
   mirroring the folder layout, and prints the size saved and the duration. Files whose output is already newer are
   skipped.
   - One file only: `npm run audio:compress -- audio-src/characters/jiyan.m4a`
   - Higher quality: `npm run audio:compress -- --bitrate 64k`
   - Re-encode everything: `npm run audio:compress -- --force`
3. Copy the printed duration (`m:ss` or `h:mm:ss`) into the entry's `audioDuration`.
4. Upload the file from `audio-out/` to R2 manually, keeping its path under `audio-out/` as the object key
   (`audio-out/jiyan.m4a` becomes `jiyan.m4a`, `audio-out/characters/jiyan.m4a` becomes `characters/jiyan.m4a`). The
   script never uploads anything.
5. Set the entry's `audio` (or `audioSummary` / `audioDetail`) to that object key only: `audioSummary: jiyan.m4a`.
   The site prefixes `PUBLIC_R2_URL`, so moving to a custom domain means changing one variable, not every entry.

`PUBLIC_R2_URL` is where audio is served from. Production uses `/audio`: the Pages Function in
`functions/audio/[[path]].ts` reads the bucket through the `AUDIO_BUCKET` binding and streams it from the site's own
origin, with range requests for seeking. The bucket's `r2.dev` URL is not used in production because some networks
(several Indonesian ISPs among them) refuse `*.r2.dev`, and Cloudflare rate-limits that host. A custom domain on the
bucket (`https://audio.example.com`) also works if one is added later. Locally, put the bucket's public URL in `.env`
or leave it unset.
When it is unset, audio is served from `public/audio/` (handy for local testing; those files stay untracked), and a
Cloudflare Pages build fails so a deploy never ships broken audio links. Root-relative paths and full `https://` URLs
in frontmatter still work and are used as is.

## Deployment

The Cloudflare Pages project is connected to the GitHub repository. Every push to `main` builds and deploys production;
other branches (such as `dev`) get preview deployments. CI in GitHub Actions only validates.

Pages project settings:

- Production branch: `main`
- Build command: `npm run build:strict`
- Build output directory: `dist`
- Environment variables (Production and Preview): `PUBLIC_R2_URL` (`/audio`), `SITE_URL`
  (`https://echoes-of-solaris.pages.dev`) and `NODE_VERSION` (`22.12.0`). The build fails if `PUBLIC_R2_URL` is unset.
- Bindings (Production and Preview): R2 bucket `AUDIO_BUCKET` pointing at the audio bucket, used by
  `functions/audio/[[path]].ts`.
- Error reports ("Lapor kesalahan", see below): `PUBLIC_TURNSTILE_SITE_KEY` as a plain variable, and
  `DISCORD_FEEDBACK_WEBHOOK` and `TURNSTILE_SECRET_KEY` as encrypted secrets.

## Error reports

Every Act and Resonator page, and the footer, has a "Lapor kesalahan" link. It opens a dialog
(`src/components/ui/ReportDialog.astro`) where a reader picks a category, describes the mistake and may leave a
contact. The page title and path are filled in automatically. The form posts to the same-origin Pages Function
`functions/api/report.ts`, which checks Cloudflare Turnstile, a honeypot field, length limits and a small rate limit,
then sends a Discord embed (category as title and colour, page link, message, contact, time). No IP address or other
personal data is sent. Without JavaScript the link opens an email to the site address instead.

Setup, once:

1. Discord: Server Settings → Integrations → Webhooks → New Webhook, pick the channel, copy the URL. Never commit it or
   paste it anywhere public; treat it as a password. For a **forum channel**, create the webhook on the forum itself
   and append `?thread_id=<post id>` (right-click the post → Copy Thread ID, with Developer Mode on) so every report
   lands in that post; without it Discord rejects the message.
2. Cloudflare dashboard → Turnstile → Add widget for the site's hostnames (the `pages.dev` domain and any custom
   domain). Note the site key and secret key.
3. Pages project → Settings → Variables and Secrets, for Production and Preview:
   - `PUBLIC_TURNSTILE_SITE_KEY`: the Turnstile site key (plain text; it is public and read at build time).
   - `TURNSTILE_SECRET_KEY`: the Turnstile secret key (type Secret).
   - `DISCORD_FEEDBACK_WEBHOOK`: the Discord webhook URL (type Secret).
4. Redeploy so the build picks up the site key. Until both secrets are set the endpoint answers 503 and the dialog tells
   readers to use email.

The Content Security Policy already allows `challenges.cloudflare.com` for the Turnstile script and frame
(`src/lib/security-headers.ts`). To try the endpoint locally, build and run `npx wrangler pages dev dist` with a
`.dev.vars` file holding the two secrets; Cloudflare's test keys (site key `1x00000000000000000000AA`, secret
`1x0000000000000000000000000000000AA`) always pass.

Larger batches of work collect on `dev` and merge into `main` when ready.
