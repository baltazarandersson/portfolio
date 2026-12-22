# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **A card of my own** opens the slideshow: a photo that forms out of letters, a tab with a
  face, its own blue and a way to How I got here.
- That I am available, in the header.
- React Native, Expo, Playwright and Jest among the technologies.

### Changed

- The first picture is there in a few squares from the start, instead of an empty card
  until it forms, and a visit brings only the next film, not the three.
- The slideshow is larger, and the first section fills tall screens.
- The closing scene is butiá palms by the sea, drawn only with characters over the page: a
  high sun on the light theme, one that touches the water on the dark one, and it travels
  when you switch. Now and then a red fishing boat crosses, with its lamp lit at dusk, and
  the herons fly off as it comes near. It no longer brings a film.
- The background and the closing scene let the page rest between one drawing and the next,
  so a page that nobody touches takes about half the work.

### Fixed

- The button over a picture no longer covers the bar at the bottom of Medianera.
- The main title was in the page twice, once for each length.
- A card without a clip left the ones after it without theirs.

## [3.1.0] - 2026-12-20

The rest of the site catches up with the home.

### Added

- **One way to build a page**: a `Section` part on the shared background, with its
  strength, its colors and letters in its empty space. The home, the blog, posts and
  the 404 are made of it.
- **The blog in the home's style**: the latest post leads with its picture, which forms
  out of letters, and the rest follow as an archive by year with a small picture each.
  A post reads as one column: the title, its picture and the start of the text share the
  first screen, the contents ride beside it, and the line under the header fills as you read. A post can wear a product's colors.
- **A header that gets out of the way**: only words at the top of the home, glass and a
  thin line once you scroll, an EN | ES capsule that keeps your place, a theme switch
  that turns from sun to moon and follows the system until you pick, and a new phone menu.
- The changelog post became a permanent record, newest version first.
- **One icon set** on a shared grid and stroke, for Astro and Svelte alike.
- **An ASCII lab** at `/lab/ascii/`, hidden from search: a word, the mix between two
  colors, the glow and the kind of letters, to record clips of the background.

### Changed

- Letters with depth and light, and a softer way into the coast.
- The slideshow swaps picture, colors and film in one frame; the staircase fills up as
  one; every section takes at least a screen on phones.
- Colors in the blog come from the tokens, not from fixed palette classes; the focus ring
  is the same everywhere.
- A tall section draws its letters in tiles and frees the ones away from the window, so
  long pages have letters all the way down.

### Fixed

- Dates of posts showed the day before in time zones behind UTC.
- The name in the header could not be clicked after scrolling.

## [3.0.0] - 2026-12-20

A new home, built around the products.

### Added

- **The products first**: Médano Labs, Medianera and Bitácora open the home in a
  slideshow that can be paused, with a short film of each one.
- **What I do** in four parts, and **How I got here** as a staircase where each stage
  adds one of them. On phones the stages go on by themselves and can be pressed or slid.
- **A closing scene**: a coast drawn with characters, with the daylight of the hour in
  Uruguay.
- **Short texts for phones**, in both languages.
- A page for addresses that do not exist, a sitemap and a new card for shared links.

### Changed

- Oxanium for titles, names and controls, and Chakra Petch for running text.
- A background that changes color with the section on screen and keeps its place when the
  bar of a phone's browser hides.
- Every control on a phone is at least 44 px, and the header takes less room.
- The menu measures the page once per scroll instead of once per link, pictures and fonts
  weigh less, and the browser keeps what it already downloaded.

### Removed

- The old project list with practice projects, the previous background and their
  components.

## [2.2.0] - 2026-06-06

The site is now fully bilingual.

### Added

- **Site-wide EN/ES internationalization** via Astro's built-in i18n routing.
  English stays at `/`, Spanish lives under `/es/`. A single `src/i18n` dictionary
  drives every string; components read `Astro.currentLocale`.
- **Global language switcher** in the header, paired with the theme toggle as a
  utility cluster on every breakpoint. It maps blog posts to their translation via
  `translationKey` and emits `hreflang` alternates.
- **Side-by-side device figures** in blog prose (`figure[data-layout="row"]`):
  a desktop and a mobile screenshot shown together, stacking on small screens.

### Changed

- The per-post EN/ES switcher (which only appeared when both translations existed)
  was replaced by the **global header switcher**.
- Localized landing copy and project/job data through the dictionary; dates and
  durations now format per locale.

## [2.1.0] - 2026-06-06

Social sharing, SEO metadata, and a few polish passes.

### Added

- **Open Graph & Twitter Card metadata** with absolute URLs, plus a per-post
  `heroImage` and an on-page **share** control (Web Share API with copy-link
  fallback) so links unfurl on LinkedIn/X.
- **Portfolio v2** project card.
- **Mobile project spotlight**: on small screens the project list reveals one
  card's info at a time — the one closest to the middle of the viewport.

### Changed

- Tightened the article title size and rewrote project copy in a warmer voice.

### Fixed

- **Vercel production build** failing with `MissingSharp`: pinned the Linux Sharp
  binary in `optionalDependencies` and deduplicated Sharp via `resolutions`.

### Tooling

- **Husky `pre-commit` gate** running `yarn run gate` (format + check + spellcheck).

## [2.0.0] - 2026-06-06

First versioned milestone: the portfolio graduates from a single-page site into a
themed design system with a real blog. This is the **v2 base**.

### Added

- **Design system foundation** built on semantic color tokens (`surface`,
  `surface-muted`, `surface-elevated`, `foreground`, `muted`, `border`,
  `primary`, `accent`, `focus`) wired through Tailwind and CSS variables as the
  single source of truth for color.
- **Blog at `/blog`**: Markdown content collection, `Prose` typography,
  a scroll-spy **Table of Contents**, and an **EN/ES language switcher** that
  appears only when both translations exist.
- **View transitions** (`ClientRouter`) for SPA-like navigation between pages.
- **Dual background visuals**: an autonomous floating ball plus a cursor-following
  ball that coexist on desktop.
- **Versioning**: semantic versioning, this changelog, and an optional `version`
  field on blog posts to tag release notes.

### Changed

- **New warm "sunset" light theme** (Gruvbox-based): deeper sand backgrounds,
  warm dark-brown body text, and burnt-orange accents. Dark mode preserved.
- **Full token migration**: every component (cards, header, drawer, blog, prose)
  now themes through tokens instead of hardcoded `zinc`/`rgb` values.

### Fixed

- **Theme persistence across navigation**: the selected theme no longer flips on
  view-transition page changes (re-applied on initial load and `astro:after-swap`).

### Accessibility

- **Full-card clickable blog cards** via an accessible stretched-link pattern —
  the whole card is the hit target while tags and the CTA stay independent.
- Focus-visible rings unified through tokens, with light-mode accent contrast
  checked against WCAG AA.

[2.2.0]: https://github.com/baltazarandersson/portfolio/releases/tag/v2.2.0
[2.1.0]: https://github.com/baltazarandersson/portfolio/releases/tag/v2.1.0
[2.0.0]: https://github.com/baltazarandersson/portfolio/releases/tag/v2.0.0
