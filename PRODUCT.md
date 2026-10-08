# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Indonesian-speaking Wuthering Waves players who want to understand, read, revisit, or listen to the game's story and
lore in Indonesian. They arrive mostly on phones (then tablets, then desktop), often to catch up on a Chapter or Act
they skipped, to revisit a character's backstory, or to follow the plot without replaying it in-game.

## Product Purpose

An organized, Indonesian-language lore library for Wuthering Waves: Character Backstories, the Main Story (Chapters and
Acts) and Companion Quests, with room for future categories (factions, regions, world lore, timeline, glossary,
character relationships). Success means long story content is comfortable to read on a phone, readers can pick up where
they left off, and they can find and move between related lore easily.

## Positioning

Every lore page can carry an audio summary: a podcast-style recap of that page, generated with Google NotebookLM, played
in the page. Indonesian fandom wikis and lore videos offer either text or video; Echoes of Solaris pairs structured,
readable Indonesian text with a listenable summary for the same entry.

## Operating Context

- Read-heavy, static pages. No accounts; reading progress, last visited and preferences live in the visitor's browser.
- Readers switch between reading and listening; a sticky audio player follows them across the page and must work on
  small screens.
- Content is written by a single editor (the maintainer) as MDX/YAML in Git, translated from the official English game
  text, and published through manual deploys.

## Capabilities and Constraints

- Content types: characters, chapters, acts, companion quests; each entry is `draft` or `published`.
- Audio: one `.m4a` summary per page at most, from NotebookLM. No download button or download feature.
- Reading progress, Continue Reading, Next/Previous across Acts and Chapters, basic search, anonymous reactions, and a
  report-incorrect-information form (Turnstile-protected).
- Non-goals: accounts, profiles, comments, user-generated content, multilingual content, audio downloads, a CMS, a lore
  database.
- Static-first, progressive enhancement: pages are readable with JavaScript disabled.
- Performance targets: Lighthouse performance ≥ 90, LCP < 2.5s, INP < 200ms, CLS < 0.1. Modern browsers only.

## Brand Commitments

- Name: **Echoes of Solaris**. Unofficial fan project; never presented as an official Wuthering Waves service. Lore pages
  keep a concise disclaimer: unofficial translation, not affiliated with the rights holder, IP belongs to its owners.
- Voice: formal, standard Indonesian (_bahasa Indonesia baku_). Game terms, character and place names stay as they
  appear in the game.
- Lore pages carry a spoiler warning; Resonator pages opt in per entry (`spoiler: true`).

## Evidence on Hand

- Sample content only so far: `content/characters/jiyan.mdx`, `content/companion-quests/jiyan.mdx`,
  `content/main-story/chapter-01/`.
- No audience numbers, testimonials or press exist; do not invent them.

## Product Principles

1. Reading comes first: no effect or decoration may cost readability or reading performance.
2. Text and audio are equal ways into the same story; neither should be an afterthought.
3. Honest about what it is: unofficial, translated from English, spoilers flagged.
4. Mobile-first in every decision.
5. Extend by adding content types, not by adding platform features.

## Accessibility & Inclusion

WCAG-minded baseline (spec §43): semantic HTML, correct heading hierarchy, keyboard navigation, visible focus, labelled
controls, sufficient contrast, meaningful alt text, screen-reader-friendly navigation, adequate touch targets, and
`prefers-reduced-motion` respected by every animation.
