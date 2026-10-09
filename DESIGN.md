---
name: Echoes of Solaris
description: An unofficial Indonesian lore archive for Wuthering Waves, presented as a late-night lore broadcast.
colors:
  laut-950: '#021a1c'
  laut-900: '#05272a'
  laut-800: '#0a3639'
  laut-700: '#124b4b'
  laut-600: '#1d6560'
  buih-50: '#f3eee2'
  buih-200: '#cddbd3'
  buih-400: '#93b8ae'
  ganggang-300: '#7fd1c1'
  sinyal-300: '#ffb39c'
  sinyal-400: '#ff8a68'
  sinyal-500: '#f2663f'
typography:
  display:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2.25rem, 7.5vw, 5rem)'
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: '-0.03em'
    fontVariation: "'wdth' 118"
  headline:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.75rem, 5vw, 3rem)'
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: '-0.02em'
    fontVariation: "'wdth' 118"
  title:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 700
    lineHeight: 1.333
    letterSpacing: '-0.01em'
    fontVariation: "'wdth' 118"
  channel:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 600
    lineHeight: 1.333
    fontVariation: "'wdth' 72"
  entry-title:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: 'Literata Variable, ui-serif, Georgia, serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.625
  ui:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 600
    lineHeight: 1.5
  label:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.43
    fontFeature: "'tnum'"
  wordmark:
    fontFamily: 'Archivo Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: '0.06em'
    fontVariation: "'wdth' 118"
rounded:
  sm: '2px'
  DEFAULT: '4px'
  md: '6px'
  full: '9999px'
spacing:
  gutter: '16px'
  row: '16px'
  rail: '22rem'
  column-gap: '48px'
  section: '56px'
  touch: '44px'
  container: '72rem'
  prose: '68ch'
components:
  button-play-hero:
    backgroundColor: '{colors.sinyal-400}'
    textColor: '{colors.laut-950}'
    typography: '{typography.ui}'
    rounded: '{rounded.full}'
    padding: '8px 24px 8px 8px'
    height: '56px'
  button-play-hero-hover:
    backgroundColor: '{colors.sinyal-300}'
  button-play-row:
    textColor: '{colors.buih-50}'
    rounded: '{rounded.full}'
    padding: '12px'
    size: '44px'
  button-play-row-hover:
    textColor: '{colors.sinyal-300}'
  button-play-row-playing:
    backgroundColor: '{colors.sinyal-400}'
    textColor: '{colors.laut-950}'
  button-solid:
    backgroundColor: '{colors.buih-50}'
    textColor: '{colors.laut-950}'
    typography: '{typography.ui}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '44px'
  button-solid-hover:
    backgroundColor: '{colors.buih-200}'
  input-search:
    backgroundColor: '{colors.laut-950}'
    textColor: '{colors.buih-50}'
    rounded: '{rounded.md}'
    padding: '0 12px'
    height: '44px'
  chip-spoiler:
    textColor: '{colors.sinyal-300}'
    rounded: '{rounded.full}'
    padding: '2px 10px 2px 7px'
  nav-link:
    textColor: '{colors.buih-200}'
    typography: '{typography.label}'
    rounded: '{rounded.DEFAULT}'
    padding: '0 8px'
    height: '44px'
  nav-link-current:
    textColor: '{colors.buih-50}'
  link-action:
    textColor: '{colors.buih-50}'
    typography: '{typography.ui}'
    height: '44px'
---

# Design System: Echoes of Solaris

## Overview

**Creative North Star: "Siaran Malam"**

The site is a late-night lore broadcast. A deep night-sea field carries every page, foam-white text reads on it, and a
single warm signal colour marks what is on air. The newest entry with an audio summary is presented as the current
broadcast with a playable waveform; everything else is a schedule: rows separated by hairline rules, never a grid of
equal cards.

Density is calm and editorial. Headings speak in a wide, heavy station voice; prose is set in a reading serif at a
comfortable measure; metadata is small, tinted and tabular. Depth comes from two sea tones (a lighter band for the
station header and the on-air block, a darker field for the rest), not from shadows. The one graphic is a decorative
per-entry waveform, seeded from the entry id so each entry has its own horizon, which doubles as the seek bar of the
audio player.

Reading comes first: every effect is optional, every animation stops under reduced motion, and the page is fully
readable with JavaScript disabled (the native `<audio>` control stands in for the waveform player).

**Key Characteristics:**

- Night-sea teal field, foam-tinted text, no neutral greys.
- One signal colour, reserved for on-air state, the primary play action and focus.
- Archivo at two widths (wide for the station voice, narrow for channel names); Literata for prose.
- Hairline rules instead of cards; flat surfaces, no shadows.
- A seeded decorative waveform as the signature graphic and the seek surface.

## Colors

A cold, deep teal ground with warm foam text and one hot signal accent.

### Primary

- **Signal Coral** (sinyal-400): the on-air colour. Fills the hero play pill, the on-air lamp, the played portion of
  the waveform, a playing row's play button, the focus outline, text selection and the caret.
- **Signal Glow** (sinyal-300): the hover state of signal controls (hero pill hover, row play-button hover text) and
  the audio error message, and the spoiler chip text.
- **Signal Ember** (sinyal-500): the deep end of the signal ramp; defined but not yet used on shipped surfaces.

### Neutral

- **Abyss** (laut-950): the darkest sea. Text on signal and foam fills, the search input well, the hero play-icon disc,
  the scrollbar track.
- **Night Sea** (laut-900): the page field.
- **Shallow Night** (laut-800): the raised band for the station header and the on-air hero.
- **Hairline Sea** (laut-700): every rule and divider; the track of progress bars.
- **Rule Tide** (laut-600): the stronger rule under the hero heading, input and row-button borders, the scrollbar thumb.
- **Foam** (buih-50): headings, entry titles, action links, the solid button fill.
- **Mist** (buih-200): body and prose text, form labels.
- **Drift** (buih-400): metadata, descriptions, placeholders, footer copy; at 45% opacity, the unplayed waveform bars;
  at 60% opacity, link underlines. Also the h3 sub-headings inside story prose.

### Accent

- **Seagrass** (ganggang-300, #7fd1c1): h2 section headings inside story prose (character pages), so long lore
  reads in clear sections instead of an unbroken wall of foam. 8.87:1 on laut-900. It is a sea tint, not a signal:
  it never marks on-air state, actions, focus, links or dividers, so the Signal Reserve Rule still holds. Its one
  other use is the 1px border of a checked filter chip, where it marks a selection, not an action.

### Named Rules

**The Signal Reserve Rule.** Sinyal means "on air", "press here to listen" or "you are here (focus)". It never
decorates: no signal headings, dividers, underlines, backgrounds or illustrations. If a screen shows signal colour
where nothing is playing, focusable or the primary listen action, it is wrong. One exception, chosen by the
maintainer: the spoiler chip is outlined in signal so the warning is noticed before reading. It stays an outline, never
a fill, so it does not compete with the on-air lamp beside it.

**The Foam Not Grey Rule.** Every text colour is a buih tint drawn from the sea. Do not introduce neutral greys
(`slate`, `zinc`, `gray`) for text or rules.

## Typography

**Display Font:** Archivo Variable (with ui-sans-serif, system-ui fallbacks), using its width axis
**Body Font:** Literata Variable (with ui-serif, Georgia fallbacks), optical-size axis
**Label/Mono Font:** Archivo at normal width with tabular numerals

**Character:** a broadcast-station grotesque stretched wide for the voice of the station, squeezed narrow for channel
names, against a warm, bookish serif for anything meant to be read at length.

### Hierarchy

- **Display** (700, wide, clamp(2.25rem, 7.5vw, 5rem), line-height 0.95, tracking -0.03em): the page's single h1,
  capped near 15ch. On the homepage each word rises once from behind its own baseline on load (750ms,
  `--ease-out-expo`, 80ms stagger, transform only); reduced motion gets a 400ms fade instead.
- **Headline** (600, wide, clamp(1.75rem, 5vw, 3rem), line-height 1.25, tracking -0.02em): the on-air entry title.
- **Title** (700, wide, 1.5rem, tracking -0.01em): section headings ("Kanal", "Cari", "Lanjutkan Membaca"); the
  schedule heading uses the same voice at 1.25rem.
- **Channel** (600, narrow, 1.5rem): channel names in the "Kanal" list, the only use of the narrow width.
- **Entry title** (600, normal width, 1.125rem, line-height 1.375): schedule row titles, clamped to two lines.
- **Body** (Literata 400, 1rem to 1.125rem, line-height 1.625): intros and prose, 54ch to 60ch on the homepage,
  68ch (`--container-prose`) for reading pages.
- **Label** (400, 0.875rem, tabular numerals): meta lines (section · reading time · date), clock readouts, counts. Meta
  items are joined by a middle dot that is `aria-hidden`.
- **Wordmark** (700, wide, 1rem, tracking 0.06em, uppercase): the site name in the station header only.

### Named Rules

**The Two Widths Rule.** Width carries role: wide (118%) is the station speaking (h1, section and entry headings,
wordmark), narrow (72%) names a channel, normal width is UI and metadata. Literata is for prose only, never for
controls or headings.

**The Wordmark Is The Only Caps Rule.** Uppercase tracked type belongs to the wordmark. Sections and statuses are named
in sentence case at their own heading level, not with small uppercase labels above the title.

## Layout

Mobile-first, single column, widening to a two-column grid at `lg` (1024px): a fluid main column (`minmax(0, 1fr)`)
and a fixed 22rem rail, with 48px column gaps in the hero and 64px below it. The container is 72rem wide with 16px side
gutters. Bands stack vertically: station header (Shallow Night), hero band (Shallow Night, closed by a hairline), then
the page field (Night Sea) with sections spaced 56px apart.

The homepage hero is a poster column: on desktop the h1 (up to 6rem, capped near 11ch) sits vertically centred
beside a 28rem cover image (3:4, a Rule Tide top rule) that sinks 6rem past the band into the page below; on phones the
cover follows the h1 at 16:10. A Rule Tide
rule then separates the on-air block from the schedule rail. Lists are runs of rows, each opened by a 1px top rule and
the list closed by a bottom rule; rows carry 16px vertical padding. Every interactive target is at least 44px tall.
Meta lines wrap with small gaps instead of truncating; long titles balance (`text-wrap: balance` on h1 to h3).

## Elevation & Depth

Flat. There is no shadow vocabulary. Depth comes from tonal bands (laut-800 over laut-900, laut-950 for wells such as
the search input) and from 1px rules. The only `box-shadow` in the build is the on-air lamp's expanding ring, which is
motion, not elevation.

### Named Rules

**The Hairline Rule.** Group content with rules and tonal bands, never with cards, raised panels or drop shadows. Use
laut-700 for row dividers and laut-600 where a rule must hold more weight (the hero divider, input and button borders).

**The Portrait Gallery Exception.** The Resonator index (`/resonators`) is the one grid of equal tiles, chosen by the
maintainer: with 50+ Resonators, a face is recognised faster than a name is read. The tiles stay flat (no shadow, no
radius, no panel behind the text); only the square portrait well is framed, by a 1px laut-700 rule.

## Shapes

Rectilinear layout, round controls. Containers have no radius because there are no containers: rows and bands run
square to the rules. Round forms are reserved for things that are pressed or that signal: the play pill and play
buttons, the on-air lamp and row lamp, the spoiler chip, and the progress bar (all fully rounded). Text fields and the
solid button use gently rounded corners (6px); the seek surface 2px; the nav link focus box 4px. Waveform bars are thin
rounded capsules (2.4 units wide, 1.2 radius) on a 4-unit step, stretched to fill their box.

## Components

### Buttons

- **Play pill (hero):** the primary action of the page. Signal Coral fill, Abyss text, fully rounded, 56px tall, with a
  40px Abyss disc holding the play/pause glyph in signal colour, then the label "Dengarkan" (it becomes "Jeda" while
  playing). Hover lightens to Signal Glow; active scales to 0.98; 200ms transition.
- **Play button (row):** a 44px circle with a Rule Tide border and Foam glyph. Hover turns the border signal and the
  glyph Signal Glow. While playing it fills with Signal Coral and the glyph turns Abyss.
- **Solid button:** Foam fill, Abyss text, 6px radius, 44px tall, used for form submission ("Cari"). Hover settles to
  Mist.
- **Glyphs:** play and pause are inline SVG paths, never text glyphs or icon fonts.

### Chips

- **Spoiler chip:** outline only, a 1px Signal Coral border, Signal Glow text at 0.75rem bold, a 14px warning-triangle
  glyph before the text, fully rounded, sitting at the end of the meta line ("Mengandung spoiler"). The one
  sanctioned non-audio use of signal (see The Signal Reserve Rule).

### Inputs / Fields

- **Search field:** an Abyss well with a Rule Tide border, Foam text, Drift placeholder, 6px radius, 44px tall, with a
  visible label above it in Mist.
- **Focus:** the global focus style, a 2px Signal Coral outline offset by 2px.

### Navigation

- **Station header:** the site mark (`SiteLogo`, the favicon drawing) and the wordmark with a one-line Drift tagline
  ("Siaran lore Wuthering Waves berbahasa Indonesia") on the left, primary navigation and then the search field on the right; both wrap under the wordmark
  on narrow screens, the search field at full width.
- **Station footer (sign-off):** a Shallow Night band that closes every page. A brand column (site mark, wordmark,
  Drift description, Facebook/Discord/GitHub icon links at 44px) beside "Jelajahi" (primary navigation plus
  Pencarian) and "Kontak" (email) columns from `lg`, stacked on phones. A static seeded waveform in Drift marks
  "akhir siaran", then a hairline and the unofficial attribution paragraph.
- **Header search:** a search field (16rem from `sm`) with autocomplete, following the ARIA combobox pattern. Up to six
  suggestions (Foam title, Drift section) plus "Lihat semua hasil", in an Abyss list with hairline rows; the
  highlighted row takes Shallow Night. Without JavaScript it submits to `/search`, which lists the whole archive.
- **Links:** 0.875rem Mist, 44px tall; hover goes to Foam. The current page is Foam with a 2px Foam underline offset
  8px below the text (`aria-current="page"`).

### Action links

Text actions ("Baca teks lengkap", "Lanjutkan membaca") are semibold Foam with a 1px underline in Drift at 60%,
offset 0.22em; hover brightens the underline to Foam. They are links, not buttons, and never take signal colour.

### Schedule row

A list item opened by a hairline: an entry title (two-line clamp), a Drift meta line, and either a row play button with
a 24-bar mini waveform and the duration, or the text "Audio menyusul". On `sm` the audio sits to the right of the text;
in the desktop rail it stacks below. While its summary plays, a small signal lamp appears before the title.

### Resonator tile

A square portrait well (Shallow Night, 1px Hairline Sea frame, no radius) holding the Resonator's official head icon,
or the name's initial in Archivo wide Rule Tide while no portrait exists. The official attribute icon sits in the
top-left corner and the weapon icon in the bottom-right, each on a small Abyss disc (80%) so it reads over any art;
their names are screen-reader text only. Beneath the well: the name (Foam, 600, 0.875rem, 1rem from `sm`, one line)
with the rarity right-aligned ("5" and a drawn star, Drift, tabular), then small outlined badges in Rule Tide: the
audio summary (a four-bar glyph and its duration) and "Draf". Badges are information, not actions, so they never take
signal. Portrait, name and badges form one link; hover turns the frame Mist, underlines the name and pushes the
portrait in slowly (scale 1.05, 600ms, `--ease-out-expo`; no zoom under reduced motion). The grid runs 3
columns on phones, 4 at `sm`, 5 at `md`, 7 at `lg`. Official assets carry a one-line non-commercial attribution
under the grid. The Resonator page itself shows the half-body art (`cover`), never the head icon.

### Filter chip

A checkbox styled as a fully rounded 44px chip: Rule Tide border, Mist semibold label, optional 20px official icon.
Checked fills Rule Tide with a Seagrass border and Foam text, so the white official icons stay visible (never signal).
Chips sit in labelled groups (`fieldset`/`legend`: Atribut,
Senjata, Rarity) that always wrap, so every option is tappable without sideways scrolling. The selection mirrors the URL in English
(`?attribute=aero&weapon=sword&rarity=5`), OR inside a group and AND across groups; the result count is announced
politely. "Reset filters" sits under the last group as an outlined 44px pill with a reset glyph; it is disabled
(dimmed Drift) until a filter is active, so the layout never jumps. On hover a Hairline Sea
band rises through an unchecked chip from its bottom edge, and fills the enabled reset pill from the left ("tide fill",
300ms, `--ease-out-expo`); reduced motion shows the fill without the travel. Without JavaScript the filters are hidden and every tile shows.

### Channel row

A full-row link: the channel name in the narrow width, a Drift description beneath, and the entry count (or "Segera")
right-aligned in tabular numerals. Hover underlines the channel name.

### Jump row

The "Lompat ke Chapter" list on the Main Story index: one full-row in-page link per chapter, opened by a hairline. The
chapter name sits in the narrow width with a Drift line beneath (region and Act count, or only the region, or
"Segera" while the chapter has no Acts). A 44px outlined circle in Rule Tide on the right holds a down arrow. Hover
fills the row with Hairline Sea at 70%, turns the circle Mist and nudges the arrow down 3px (300ms,
`--ease-out-expo`; no travel under reduced motion). The chapter landed on flashes its large Rule Tide numeral from Mist
back to Rule Tide (1.6s), only when motion is allowed.

### Act row

A full-row link inside a chapter's ordered list, opened by a hairline: the Act's position in its chapter as a
zero-padded Archivo wide number in Drift (decorative; screen readers hear "Act 01:" before the title), the title (Foam,
600, two-line clamp, underlined on hover), and a Drift meta line ("Baca N menit", the date) followed by the outlined
audio badge and, in development, "Draf". A right-hand slot (stacked under the text on phones) is reserved for per-Act
progress; it stays empty until progress is stored, and without JavaScript nothing progress-related shows. A chapter
without Acts shows "Act segera hadir." between hairlines instead of the list.

### Audio summary and waveform (signature)

The player is a custom element (`eos-audio`) over a native `<audio controls>` fallback; with JavaScript off the browser
control is shown, and no download affordance is ever offered. The hero variant places the play pill and the clock
readout ("0:00 / 1:35") on one line and the waveform horizon full width beneath it (64px tall, 80px from `sm`), with a
transparent range input laid over the waveform for seeking; its focus is drawn as a 2px signal outline around the
waveform, offset 4px.

The waveform is decorative (`aria-hidden`; the audio is not analysed) and seeded from the entry id. Two identical bar
layers are stacked: the base in Drift at 45%, the played layer in Signal Coral clipped to the playhead (`--progress`,
0.25s linear). While playing, the played bars breathe (scaleY 1 to 0.72, 1.4s, staggered 97ms per bar). Where an entry
has no audio yet, the waveform is shown at 40-50% opacity with a note ("Ringkasan audio untuk entri ini menyusul.").

**The One On Air Rule.** Only one summary plays at a time: starting any player pauses every other one on the page.

### On-air lamp

A 10px Signal Coral dot before "Baru mengudara" in the on-air meta line, pulsing an expanding ring (2.4s, alternate,
expo ease-out). The state is named in the meta line next to the lamp, not as a label above the title.

## Do's and Don'ts

### Do:

- **Do** keep signal colour (sinyal-400, hover sinyal-300) for on-air state, the primary listen action, focus and the outlined spoiler chip only.
- **Do** separate listed content with 1px laut-700 rules and tonal bands.
- **Do** set headings in Archivo wide (118%), channel names in Archivo narrow (72%), and prose in Literata at 54ch to
  68ch.
- **Do** give every control and link a 44px minimum target and rely on the global 2px signal focus outline (offset 2px).
- **Do** use tabular numerals for times, durations, counts and percentages.
- **Do** gate every animation behind `prefers-reduced-motion: no-preference`, with `--ease-out-expo` as the easing.
- **Do** keep pages readable without JavaScript; enhance native elements (the `<audio>` control) rather than replace
  them.
- **Do** keep UI copy, labels and `aria-label`s in formal Indonesian, and keep the unofficial attribution in the footer.

### Don't:

- **Don't** use sinyal for decoration: not for link underlines, headings, rules, backgrounds or illustration.
- **Don't** introduce neutral greys; tint text and rules from the buih and laut ramps.
- **Don't** present listings as grids of equal cards (the Resonator portrait gallery is the one exception), and don't
  add drop shadows or raised panels.
- **Don't** add small uppercase labels above titles; name a section with its own heading and put status in the meta
  line.
- **Don't** use Literata for controls, navigation or headings, or Archivo for long-form prose.
- **Don't** offer an audio download control or let more than one summary play at once.
