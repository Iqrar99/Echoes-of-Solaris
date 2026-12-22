---
name: Echoes of Solaris
description: An unofficial Indonesian lore archive for Wuthering Waves, presented as a lore broadcast picked up on an in-world receiver.
dials: 'ENERGY 3 / RHYTHM 3 / MOTION 2'
colors:
  malam-950: '#050608'
  malam-900: '#08090c'
  malam-800: '#111319'
  malam-700: '#24262c'
  malam-600: '#3a3c42'
  malam-500: '#606268'
  tulang-50: '#ece6d8'
  tulang-200: '#bdb7aa'
  tulang-400: '#8d897f'
  surya-200: '#ecd7a0'
  surya-300: '#ffdb7a'
  surya-400: '#f5c542'
  surya-500: '#d9a521'
  tacet-400: '#ff4d61'
  kertas-100: '#e9e3d4'
  kertas-600: '#59554c'
typography:
  display:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2.5rem, 8vw, 5.8rem)'
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: '-0.035em'
    fontVariation: "'wdth' 118"
  headline:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2rem, 5.4vw, 3.4rem)'
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: '-0.025em'
    fontVariation: "'wdth' 118"
  channel:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.875rem'
    fontWeight: 700
    lineHeight: 1
    fontVariation: "'wdth' 72"
  entry-title:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.0625rem'
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: 'Literata Variable, ui-serif, Georgia, serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.625
  readout:
    fontFamily: 'Martian Mono Variable, ui-monospace, monospace'
    fontSize: '0.6875rem'
    fontWeight: 450
    lineHeight: 1.5
    letterSpacing: '0.08em'
    fontVariation: "'wdth' 87.5"
    textTransform: uppercase
  wordmark:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 700
    letterSpacing: '0.06em'
    fontVariation: "'wdth' 118"
rounded:
  none: '0'
  full: '9999px'
shapes:
  chamfer: '12px cut on the top-right and bottom-left corners'
spacing:
  gutter: '16px'
  rail: '22rem'
  column-gap: '48px'
  touch: '44px'
  container: '72rem'
  prose: '68ch'
---

# Design System: Echoes of Solaris

## Overview

**Creative North Star: "Resonansi"**

The archive is a lore broadcast picked up on an in-world receiver tuned to Solaris-3. It should read as if Kuro's own
web team made a page for Indonesian players, not as a template: a near-black field, warm bone text, one solar-gold
accent, cut-corner panels and small receiver readouts that number and date everything. The newest entry with an audio
summary is "on air"; everything else is a numbered schedule.

Dials (antislop): **ENERGY 3 / RHYTHM 3 / MOTION 2**. The homepage changes composition from band to band (poster hero,
gold ticker, dark on-air panel beside a schedule rail, a light paper band, the footer waveform). Motion is limited to
the title rise, the ticker drift, the on-air lamp, audio feedback and the hero art (gold echo rings from Abby, a
slowly turning dashed ring, a gentle drift, and a one-second tune-in flicker with the ruler marker sweeping on load),
and all of it stops under reduced motion.

Reading still comes first: prose pages stay calm (Literata at 68ch on the dark field), every effect is optional, and
pages are readable with JavaScript disabled.

**Key characteristics:**

- Near-black field, bone text, no neutral greys.
- One accent, solar gold; tacet crimson only for live state and spoilers.
- Archivo at two widths for the station voice, Literata for prose, Martian Mono for receiver readouts.
- Square edges and 12px chamfered corners; no radius except portraits and game icons.
- Identity motif: the receiver. Numbered readouts (`01`, `02`), corner brackets and a tuning ring around the cover art,
  a frequency ruler, a decorative waveform per entry.

## Decision log (one reason per choice)

- **Near-black field:** WuWa's own pages present art on black; the dark ground lets character art and gold carry the
  page. The site was already dark-only for night reading; there is no light theme to keep in sync.
- **Bone text (tulang), not white:** warm text reads softer for long lore and keeps the palette from looking like a
  generic dark UI.
- **Solar gold (surya) as the one accent:** the gold of Solaris' sun and of in-game rarity; used for action, focus,
  playing audio and the current page, so it always means "here".
- **Tacet crimson (tacet) for live state and spoilers only:** a warning colour that never competes with gold because it
  appears in two places.
- **Paper band (kertas) once per page at most:** breaks a long dark scroll with an editorial, printed-page rest; it
  holds the homepage channels.
- **Martian Mono readouts:** labels, indices and dates read like receiver instrument text (the identity motif). Martian
  Mono has a width axis like Archivo, so the two feel related; it is not used for headings or prose.
- **Chamfered corners:** taken from in-game HUD frames; they replace both rounded controls and generic cards.
- **Receiver frame on the cover art:** brackets, ring and ruler make the homepage art feel tuned-in rather than pasted.
- **Gold ticker:** the newest titles pass by like a broadcast crawl; it is decorative (`aria-hidden`), the same titles
  are listed in the schedule.
- **Footer waveform ("akhir siaran"):** a seeded waveform closes every page (a slow looping swell, only while on screen and never for reduced motion) instead of a second wordmark, so
  the site name appears once in the footer.

## Colors

### Ground and rules (malam)

- **malam-950:** wells (search input), text on gold and bone fills, scrollbar track.
- **malam-900:** the page field.
- **malam-800:** raised bands and panels (Act and Resonator hero bands, the on-air panel, Continue Reading strip).
- **malam-700:** hairline rules and row dividers.
- **malam-600:** strong rules, the scrollbar thumb.
- **malam-500:** input and filter-chip borders (3:1 on night grounds, WCAG 1.4.11).

### Text (tulang)

- **tulang-50:** headings, titles, the solid button fill.
- **tulang-200:** body and prose, labels.
- **tulang-400:** metadata, readouts, placeholders (5.7:1 on malam-900, 5.3:1 on malam-800).

### Accent (surya, tacet)

- **surya-400:** primary action fills (play, search submit), focus outline, current nav item, playing waveform, text
  selection, readout indices, the on-air panel's top tab.
- **surya-400, Bab count:** also the count on the Main Story Chapter cards, part of the jump link.
- **surya-300:** hover for gold controls.
- **surya-200:** h2 headings and annotation (`<ruby>`) text inside story prose only. Never actions or focus.
- **surya-500 / gema-400 (rarity):** the rarity chip and bar on Resonator tiles and the rarity tag on the Resonator page, gold for 5★ and violet for 4★ as
  in-game. The star count is always shown with it, so colour is never the only cue. Nowhere else.
- **tacet-400:** the on-air "Mengudara" label, the spoiler chip, the audio error message, the note marker on paper.

### Paper (kertas)

- **kertas-100:** the paper band ground. Text on it is malam-900; secondary text kertas-600 (5.8:1).

### Named rules

**The One Accent Rule.** Gold means "act here", "you are here" or "playing". It never fills large areas except the
ticker band and small index tabs, and never colours body text, rules or illustration.

**The Two Warnings Rule.** Tacet crimson appears only for live state and spoilers (plus the audio error). If it appears
anywhere else, it is wrong.

## Typography

- **Display** (Archivo 800, wide, clamp(2.5rem, 8vw, 5.8rem), line-height 0.92): the page's single h1. On the
  homepage each word rises from behind its baseline on load (750ms, `--ease-out-expo`, 80ms stagger); the last word
  ("didengar.") is gold.
- **Headline** (Archivo 700, wide): the on-air title and Act/Resonator page titles.
- **Channel** (Archivo 700, narrow, uppercase): channel names on the paper band, the only narrow-width use with caps.
- **Entry title** (Archivo 600, normal width): schedule rows and Act rows.
- **Body** (Literata 400): introductions and prose, 60ch on the homepage, 68ch on reading pages.
- **Readout** (`readout` utility: Martian Mono, 0.6875rem, 0.08em tracking, uppercase, tabular): kickers above page
  titles, section labels with their index (`01 Baru mengudara`), meta lines, dates (`26.10.2026`), counts, nav
  indices, the header strip, breadcrumbs, "Daftar isi". Never for sentences longer than a line.
- **Wordmark** (Archivo 700, wide, 0.06em, uppercase): the site name in the header and footer.

## Layout

Mobile-first; two columns from `lg` (a fluid main column and a 22rem rail), container 72rem with 16px gutters.

The homepage runs: receiver strip and header, poster hero (h1, lede, real channel counts; the cover art in its
receiver frame), gold ticker, Continue Reading strip (only when stored), on-air panel beside the numbered schedule
rail, the paper band (channels and search), then the footer. Section labels are readouts with a gold index and a
malam-600 rule under them.

On phones the header is the wordmark plus a search link, then the four channels as a tab strip (index above the
label, gold underline on the current one). Every target is at least 44px.

## Shapes and depth

Flat: no shadows. Depth comes from malam-800 bands and panels on malam-900, and from rules. Corners are square, or cut
with the `chamfer` utility (panels, primary buttons, inputs, the site mark). A focused chamfered element drops the
cut (`clip-path: none`) and shows the normal square gold ring, because clip-path would cut the ring's corners. Round shapes are kept only for
Resonator portraits in the channel card and for the official attribute/weapon icon discs.

## Components

- **Receiver strip:** a readout line above the header: "Arsip lore tidak resmi · Bahasa Indonesia" and the date of the
  newest entry ("Diperbarui 26.10.2026").
- **Header nav:** numbered links (`01 Beranda`); the current one is bone with a gold index and a 2px gold underline.
  Header search keeps the ARIA combobox and shows a `/` key hint; pressing `/` outside a text field focuses it.
- **Kicker:** `Kicker.astro`, a short gold rule and a readout label above a page h1 ("Kanal 02 · Latar Resonator").
- **On-air panel:** a chamfered malam-800 panel with a 4rem gold tab on its top edge; meta line starts with a tacet
  "Mengudara" label whose square lamp blinks; then the title, English original title in Literata italic, intro, the
  hero audio player and two chamfered buttons (bone solid "Baca teks lengkap", translucent secondary).
- **Chapter cards (Main Story index, "Lompat ke Chapter"):** one hairline grid under the page title, its heading outside
  the grid. Each card has the narrow Chapter name, location pills, the Bab count in surya-400 (the maintainer's choice, so
  the grid is not monotone) and one tick per Bab, the same scale as the Chapter rail. One row up to five Chapters, then
  rows of three to five; two columns on phones. The Prologue card widens to fill a short row (`src/lib/chapter-grid.ts`).
- **Chapter rail (Main Story index, from `xl`):** a receiver ruler in the left margin, one tick per Act and a long tick
  per Chapter; passed ticks are bone, the Act at the reading line is gold. Roman numerals with the name on hover or
  focus, full names from 90rem. `display: none` over the page header and footer.
- **Act row picture (Main Story index):** the in-game Act picture fills the right side of the row and fades out towards
  the title with a mask. The title column stops where the picture is still at about 20%, so text keeps its contrast over
  any picture. Rows of a Chapter without pictures keep the compact list.
- **Schedule row:** numbered (`01` to `06`) on the homepage; the index turns gold on hover and while its audio plays.
  Readout meta line (chapter · reading time · date), then the row player or "Audio menyusul".
- **Channel card (paper band):** whole-card link with "Kanal 02" readout (the same number as in the header nav), uppercase narrow name, description, real
  content preview (recent Resonator portraits, chapter names with the on-air chapter inverted, quest companions), the
  zero-padded count and a square arrow button that turns gold on hover.
- **Audio player:** hero play button is a chamfered gold block with a malam-950 square holding the glyph; row play is a
  chamfered outlined 44px square. Waveform bars are square-ended; played bars are gold.
- **Spoiler chip:** readout text in tacet with a 1px tacet border and a warning triangle, square corners.
- **Filter chip (Resonator index):** square 44px chip, malam-500 border; checked turns the border gold on malam-800.
- **Footer:** readout column headings, then the static "akhir siaran" waveform (seeded, `aria-hidden`), then the
  unofficial attribution beside a "Dibangun dengan" row: monochrome Simple Icons logos (Astro, TypeScript, Tailwind
  CSS, MDX, Cloudflare) in tulang-400 that turn gold on hover, each a 44px link with its name as `title` and screen
  reader text. The language is not repeated there; the receiver strip already states it.

## Do's and Don'ts

### Do

- **Do** keep gold for action, focus, current location and playing audio; keep tacet for live state and spoilers.
- **Do** number sections and lists with readouts when order matters, and date things as `DD.MM.YYYY` readouts.
- **Do** use real data for every number shown (channel counts, entry counts, dates); show nothing when there is none.
- **Do** gate every animation behind `prefers-reduced-motion: no-preference`.
- **Do** keep pages readable without JavaScript and keep UI copy in formal Indonesian.

### Don't

- **Don't** add rounded pills, drop shadows or glow; use square or chamfered shapes and tonal bands.
- **Don't** use readouts for sentences or prose, or Literata for controls.
- **Don't** add a second light band to a page, or put long prose on the paper band.
- **Don't** invent instrument values (fake frequencies, timers) for decoration; readouts show real labels and data.
- **Don't** offer an audio download control or let more than one summary play at once.
