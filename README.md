# Echoes of Solaris

Situs lore **Wuthering Waves** berbahasa Indonesia: latar belakang karakter, Main Story, dan Companion Quest, dengan
ringkasan audio, progres membaca, dan pencarian.

> Situs penggemar tidak resmi. Wuthering Waves dan seluruh kekayaan intelektual terkait adalah milik pemegang haknya.

## Stack

| Area           | Choice                                                         |
| -------------- | -------------------------------------------------------------- |
| Site generator | [Astro](https://astro.build) (static output)                   |
| Language       | TypeScript (strictest)                                         |
| Styling        | Tailwind CSS v4 (+ typography plugin), tokens in `src/styles/` |
| Content        | MDX in Git, validated with Astro content collections           |
| Hosting        | Cloudflare Pages (manual production deploys)                   |
| Media          | Cloudflare R2 (audio `.m4a`, large images)                     |
| API            | Cloudflare Worker in `workers/api` (reactions, reports)        |
| Database       | Cloudflare D1 (reaction counts only, never lore content)       |
| Bot protection | Cloudflare Turnstile                                           |
| Quality        | ESLint, Prettier, `astro check`, Vitest, GitHub Actions CI     |

## Getting started

Requires Node.js 22.12 or newer (see `.nvmrc`).

```sh
npm install
npm run dev        # http://localhost:4321
```

| Script                 | What it does                                                          |
| ---------------------- | --------------------------------------------------------------------- |
| `npm run dev`          | Dev server. Draft content is visible here.                            |
| `npm run build`        | Static build into `dist/`.                                            |
| `npm run build:strict` | Build that also fails on content errors Astro only logs (broken refs) |
| `npm run check`        | `astro check` (types + content schemas) and Worker typecheck          |
| `npm run lint`         | ESLint, including Astro and accessibility rules                       |
| `npm run format`       | Prettier (Astro + Tailwind class sorting)                             |
| `npm test`             | Vitest unit tests in `tests/unit`                                     |
| `npm run validate`     | Everything CI runs, in order                                          |

Set `SITE_URL` (see `.env.example`) for canonical URLs, Open Graph and the sitemap.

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
scripts/                   build tooling
```

## Content rules

- Every entry has `type`, `name`, `slug`, `status` (`draft` | `published`) and `lastUpdated`.
- `slug` must equal the file name (or the chapter folder name for `chapter.yaml`). The build fails otherwise, which also
  rules out duplicate slugs.
- Main Story order comes from `order` in `chapter.yaml` and in each Act, not from file names. Next/Previous crosses
  chapter boundaries automatically.
- `relatedCharacters` and `character` reference character slugs; unknown slugs fail `build:strict`.
- Audio is `.m4a`; assets are root-relative paths or `https://` URLs (R2).
- Drafts render in `npm run dev` only.

## Deployment

CI validates every push and pull request. Production deployment to Cloudflare Pages is **manual**; nothing deploys
automatically on push.
