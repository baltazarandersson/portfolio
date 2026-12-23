# Agentic Development Guide

This file is the operating guide for agents working in this repository. Keep it compact, current, and explicit.

## Repo Snapshot

- Stack: Astro 6, Svelte 5, Tailwind CSS 3, TypeScript 6, Yarn 1, Node 22+.
- App type: static Astro portfolio with Svelte islands for client interactivity.
- Pages live in `src/pages`.
- Local design-system mock routes live in `src/pages/design-system` and should stay unlinked from production navigation unless explicitly promoted.
- Blog content uses Astro Content Collections in `src/content/blog` with schema in `src/content.config.ts`.
- Blog translations use separate Markdown entries with matching `translationKey` and `language: en`/`language: es`; the blog index should show one entry per translation group.
- Shared UI lives in `src/components`.
- `src/components/Field` is the background of every page: one WebGL gradient that drifts and follows the scroll, never the pointer. A section sets its strength with `data-field` and its colors with `data-mood`; sections in view blend. `ambient.ts` draws letters on the `[data-ambient]` canvas of each section, only where the page is empty: it measures every line of text, button and picture (add `data-solid` to anything else it must avoid) and keeps clear of them. A letter never changes, only its strength and its size do. The ground under them is a relief in terraces, with a lit lip and a shaded foot; the mouse is a lamp over it and swells it a little, and a gust of light crosses it now and then (never on a modest device or with reduced motion). Each letter is worked out once, in a small texture, and then drawn. `data-ambient="left"` (the first section) also raises the ground around the words on the left; `data-ambient="ends"` (Experience) is quieter beside the staircase, which has its own texture, and runs out before the closing scene. Between gusts only new rows, a change of colors or the mouse draw again. `form.ts` makes a `.frame` picture appear or change through characters; at rest only the picture is there. `clips.ts` plays the `data-clip` of the frames in view. In the slideshow of the first section the picture, its colors and the clip change in the same frame, once the canvas covers them; a clip starts when its picture has formed, and the bar of the button follows the clip's own time. `data-tone` gives an element one of the accents whatever is on screen. All of it is decorative (`aria-hidden`), works without WebGL and holds still with reduced motion.
- Pending: the first card of the slideshow will be me, and it waits for a photo. The card is ready (a photo with no clip, a tab with a face instead of a name, the `sea` colors and a link to Experience, not to another site); the TODO in `src/mocks/me.ts` says which two pictures it needs, and without them the slideshow opens with the first product. Once it is in, check the four tabs again and take `/images/og/home-<lang>.jpg` again, because both show the first card.
- Until the first picture of the slideshow forms, the frame shows it in a few squares that travel inside the page (made at build time from the same file), so it is never empty. A card may leave out its clip; the ones after it still play theirs.
- On arrival only the card on screen and the next in line bring their film; the others bring their picture. The films are what weighs the most.
- `src/components/Shore` closes the home: butiá palms by the sea in Uruguay, drawn only with characters over the page. Nothing is filmed or loaded. For each cell of a grid a shader (`CHOOSE`) decides what is there and writes a character, a color and a strength; `SHOW` draws the letters. The strength is what makes it one with the letters of the other sections: full at the heart of a thing and less towards its rim, where the trace of color behind the letter goes first and then the letters come loose, so nothing ends in a line. The font is the same too (`Heming Variable`; its `^` and `~` are empty, so those two come from the next font). One material, one kind of character: strokes are leaves and grass, waves are water, dots are sand, `#` and `=` are the sun and its reflection. Keep it held back: few things, green, orange and blue with the sand between them, air on top and nothing over the buttons. The grove weighs on the right; the sun and the far dunes on the left answer it. The theme decides the hour: a high sun on a light page, one that touches the sea on a dark one, and it travels when the theme changes; the clock beside the title only tells the time. `GROVE` says where each palm stands, with fewer on a narrow scene; one under 0.2 of the height is drawn far away. One thing happens at a time: the red chalana, the boat that also sails in the studio's coast in 3D, crosses from left to right, goes behind the point of sand and comes back half a minute later, and the two herons of the point fly off as it comes near. It is a small picture made of letters (`BOAT`, with what each letter is made of in `PAINT`) that moves by whole cells; `voyage` says where the boat and the herons are, counted in the seconds the scene has been in sight, so whoever arrives sees it sail. With reduced motion it lies by the sun. Letters are drawn at the size they are shown and cells take whole pixels, so nothing is blurred. The scene moves 14 times a second, less on a modest device, and holds still with reduced motion. Without WebGL or JavaScript a picture of it takes its place (`public/shore/grove-day.webp` and `grove-dusk.webp`, which nobody else loads): take them again when the scene changes, and give them a new name, because browsers keep the old ones for days.
- Effects ask `Field/pace.ts` what the device can take: a modest one, or one that drops frames on the first scrolls, gets fewer pixels and frames. A page that is not moving should cost almost nothing, so no smooth CSS loop over the background: it repaints the whole page at every refresh. For the same reason, an effect that draws a few times a second waits for its next drawing with a timer instead of asking for every frame of the screen. Measure that without the slowed-down processor of the browser tools, which delays timers. The glass of the header is the only `backdrop-filter`, and a modest device (`html[data-modest]`) gets a plain one.
- From 1024 px wide, each section of the home fits in the screen under the header, also at 720 px high.
- The experience section is a staircase: each stage of `src/mocks/path.ts` adds one part of the work (`PARTS`) to the ones before, with the names and colors of the Scope section. From 1024 px the title lies over the low steps, so a longer title or intro has to be checked at 1280×720. Below that the drawing stays whole and small, each step is a button and one stage shows at a time; the drawing starts empty and one front fills it from the first step to the last, empties it the same way and begins again, with the text of the step it is on, until someone takes over; on a phone title, drawing and stage have to fit in one screen.
- Every page is made of `Section` parts (`src/components/Section.astro`) on the shared background: `field` is how strongly it comes up, `mood` whose colors it takes (`Field/moods.ts`), `letters` whether the ASCII grows in its empty space. The home, the blog, posts and the 404 use it; a new page does too. Colors come from the tokens (`--color-*`, `--mood`, `--mood-ink`, also as Tailwind `foreground`, `soft`, `mood`, `mood-ink`), never from fixed palette classes. A post may set `mood` in its frontmatter to wear a product's colors. Letters never sit beside running text: in a post they go around the title and at the end, and the line under the header shows how far you have read. A post reads as one column from the top: the words, a picture under a third of the screen and the start of the text share the first screen, and the contents sit right beside a text kept at 44rem, pictures included, so a long post stays a reasonable scroll. The blog index is the latest post large and an archive by year below, so it holds many posts. A section taller than 1200 px draws its letters in tiles (`Field/ambient.ts`), and a tile away from the window frees its bitmap, so any page may have letters along its whole length. `/lab/ascii/` is a hidden stage to record the background: a word, the mix between two moods (`data-blend`, `data-blend-to` on a section), the strength and the kind of letters.
- The header is only words over the first section while it is on top, and gets its glass and a hairline once you go down. Its links follow the sections of the page. The language capsule keeps you at the same place of the page; the theme follows the system until someone picks one. On phones under 355 px the theme switch moves into the menu.
- On phones the header is 64 px high and its controls are 44 px; check every page at 320, 360 and 390 px wide, in both languages and themes, and at both heights: an S25 gives 360×675 with the bar of the browser and 360×746 once it hides. Nothing drawn may depend on `innerHeight`, which changes between the two; use `svh` for what has to fit and `lvh` for backgrounds. Below 1024 px every section of the home takes at least one screen: the first one `100svh`, the others `var(--screen)`, which leaves out the header and counts in `lvh`, because the bar of the browser is gone by the time anyone gets there (with `svh` the last one falls short and the one before shows above it). What a taller screen has left over goes between the parts and to the size of the words, never to one empty band.
- Phones have their own short texts (`*.short` in `src/i18n/ui.ts`, shown by `Fit.astro`; the one in the main title is drawn by the style, so the title reads as one sentence in the HTML); a title takes one line there. Both languages keep the same number of lines in each text, so the page is as tall in one as in the other.
- Two fonts, both in `public/fonts` with their OFL licenses: Oxanium for titles, names and controls (`font-title`, `--title`) and Chakra Petch for running text. Heming only draws the characters of the backgrounds and the closing.
- Product clips live in `public/clips` as `<id>-<lang>.mp4` (hero, 1120×700, 8 s) and `<id>-detail-<lang>.mp4` (the list, 800×500). Each has its first frame in `public/images/projects` under the same name: replace both together, or the picture jumps when the clip starts.
- Blog-specific UI primitives live in `src/components/Blog` and should remain static Astro components unless interactivity is explicitly needed.
- Landing data currently lives in `src/mocks` and is accessed through thin services in `src/services`.
- What is on screen is measured once, in `src/store/section.ts`; the menu and its line only read it.
- Utilities live in `src/utils`, shared constants in `src/constants`, and shared types in `src/types`.

## Commands

- Install: `yarn`
- Dev server: `yarn dev`
- Type/content check: `yarn run check`
- Format: `yarn run format`
- Format check: `yarn run format:check`
- Spellcheck: `yarn run spellcheck`
- Fast gate (format:check + check + spellcheck): `yarn run gate`
- Production build: `yarn build`

Use `yarn run check`, not `yarn check`, because Yarn Classic treats `yarn check` as its own command.

A Husky `pre-commit` hook runs `yarn run gate` on every commit (installed via the `prepare` script). Do not bypass it with `--no-verify` unless explicitly asked.

## Build And Deploy Notes

- Deploy target is a Cloudflare Worker with static assets (`wrangler.jsonc`), served only at `https://baltazar.medanolabs.com`. `yarn deploy` builds locally and publishes `dist/` through the local Wrangler session; nothing builds on push. `baltazar.vercel.app` only redirects to the new address.
- `package.json` still pins the Linux Sharp binary in `optionalDependencies` and a `resolutions` entry for Sharp. They existed for the former Vercel (Linux x64) build and are not needed for the local build; remove them together the next time the lockfile is regenerated.
- `astro.config.mjs` sets `site`; per-page Open Graph/Twitter tags in `Layout.astro` need it to build absolute `og:image`/canonical URLs. Blog posts may set a `heroImage` (public path) used as the share image; pages without one share `/images/og/home-<lang>.jpg` (1200×630, the first section with the name). `public/_headers` sets how long the browser keeps each folder; `src/pages/sitemap.xml.ts` lists the pages and posts, and `404.astro` in each language is what the host shows for an address that does not exist.

## Internationalization (i18n)

- The site is bilingual (EN/ES) via Astro's built-in i18n routing (`i18n` in `astro.config.mjs`, `defaultLocale: 'en'`, `prefixDefaultLocale: false`): English at `/`, Spanish under `/es/`.
- All UI strings live in `src/i18n/ui.ts` (one entry per key, both languages). Helpers are in `src/i18n/utils.ts` (`getLang`, `useTranslations`, `getLocaleAlternates`) and `src/i18n/blog.ts` (locale-aware blog paths + post `translationKey` → alternates). Import via the `@i18n/*` alias.
- **Astro components** read the locale from `Astro.currentLocale`: `const t = useTranslations(Astro.currentLocale)`. Add new copy as a key in `ui.ts` (both languages) — never hardcode user-facing English in components.
- **Svelte islands** cannot read `Astro.currentLocale`; pass `lang` (and/or already-translated labels) down as props from the Astro parent (see `Header/index.astro` → `NavSection`, `Drawer`, `BlogTitleSwap`).
- **Pages** are mirrored under `src/pages/es/**` (thin shells that render the same components, which resolve the locale from the URL). `[slug].astro` must use `export async function getStaticPaths()` (NOT an arrow `const`) to avoid `Astro.props` hoisting out of render scope.
- **Localized data**: `src/mocks` holds `{ en, es }` (`LocalizedText`) for copy; `getJobs(lang)`/`getProjects(lang)` resolve it. Spanish copy should stay warm and natural, usually using the user's Uruguayan `tu` forms rather than assumed Argentine voseo unless the source text asks for another register. `src/mocks/**` and `src/i18n/ui.ts` are in `cspell` `ignorePaths`.

## Iteration Protocol

- Inspect before changing code. Read the relevant files and current conventions first.
- Work in small, closed batches: bugfix, feature, tooling, content, or review.
- Keep scope tight. Do not turn a localized request into a broad refactor.
- Prefer the smallest correct change over new abstractions.
- Reuse existing components, tokens, spacing, and visual language before introducing new patterns.
- Validate after implementation with the narrowest useful command first, then broader checks when the batch is complete.
- Review the diff before finalizing. Look for unintended file changes, dead imports, formatting churn, and behavior regressions.

## Code Quality Rules

- Avoid "AI slop": no generic redesigns, decorative noise, vague copy, or unnecessary wrappers.
- Keep functions and components readable. Extract only when reuse or complexity justifies it.
- Prefer concrete names over generic names like `data`, `item`, or `helper` when meaning is domain-specific.
- Do not add backwards-compatibility paths unless persisted data, public API, shipped behavior, or an explicit requirement needs it.
- Avoid top-level browser globals in Svelte components unless guarded or inside lifecycle code.
- Clean up subscriptions, timers, event listeners, and intervals.
- External links opened in a new tab should include `rel="noopener noreferrer"`.
- Accessibility basics matter: meaningful labels, semantic elements, keyboard-safe interactions, and useful alt text.

## Astro And Svelte Conventions

- Prefer Astro components for static markup and Svelte components only for client interactivity.
- Keep Svelte islands small and purposeful.
- Use `client:idle` or `client:only` intentionally; do not hydrate static UI by default.
- Content routes should use Content Collections when content is file-based and schema-driven.
- Blog posts must live in `src/content/blog` and use `draft: true` when not ready to publish.

## Styling Conventions

- Preserve the current visual language: light and dark themes, Oxanium and Chakra Petch, and colors from the tokens described in the Repo Snapshot.
- Tailwind 3 is the current target. Do not migrate to Tailwind 4 as part of unrelated work.
- Prefer semantic design-system primitives in `src/components` before repeating Tailwind utility clusters.
- Use `Container` for page width/padding, `Heading` with separate `as` and `variant`, and `Text` with valid semantic tags.
- Use `Card`, `ActionLink`, and `Badge` for reusable surfaces, links, and compact labels.
- Use `src/components/Blog` primitives for blog mocks and future blog pages before adding one-off article/card markup.
- For stacking contexts, use explicit local layering instead of global negative z-index when possible.
- The header should stay above page content.
- Blog content is Markdown-first. Do not add MDX support unless a post explicitly needs embedded components.

## Auto-Update Rule

Update this file before closing a batch when any of these change:

- A new page, route group, content collection, or major layout is added.
- The stack, package manager, Node version, scripts, build flow, or validation commands change.
- Repository structure or ownership conventions change.
- A recurring review finding becomes a rule.
- A new agent workflow or post-implementation gate is adopted.

If a commit is requested, include the `AGENTS.md` update in the same commit as the relevant code change. If no commit is requested, update it before the final response.

## Post-Implementation Gate

Before finalizing a batch:

- Run `yarn run gate` and `yarn build`, or say which one was skipped and why.
- Check changed UI for keyboard use, labels and useful alt text, in both languages and themes.
- Update the docs if routes, stack, scripts, content, or conventions changed.
