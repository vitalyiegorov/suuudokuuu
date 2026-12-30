# AGENTS.md — @suuudokuuu/landing-app

`@suuudokuuu/landing-app` is the fully static Next.js App Router site that owns the content and SEO surface of `https://www.suuudokuuu.com`. It is built with `output: 'export'`, so every route must be renderable at build time with no request context.

Read the root `AGENTS.md` first. Every engineering rule there applies here.

`docs/seo-pages.md` is the long-form content-page architecture guide: page anatomy, the typed lists behind the schema primitives, the concern → primitive reference table, the indexing and submission rules, and the checklist for adding a page. This file stays the rules-of-record summary; read the guide before authoring a new page or a new SEO primitive.

`docs/indexing.md` is the indexing runbook: what the build publishes, why IndexNow submission is a CLI script rather than an API route, the `INDEXNOW_KEY` environment variable and key rotation, the Search Console and Bing setup, what to monitor, and the weekly SEO report and its `GCP_SA_KEY` / `CRUX_API_KEY` setup. Read it before changing `src/indexing`, `sitemap.ts`, `robots.ts`, or any of the indexing and reporting scripts.

## Commands

```bash
bun run --cwd apps/landing-app start   # next dev
bun run --cwd apps/landing-app build   # next build -> static export in out/
bun run --cwd apps/landing-app typecheck
bun run lint   # from the root, covers every package
bun run --cwd apps/landing-app generate:rating-sample      # re-forge the committed guide sample, changes every published number
bun run --cwd apps/landing-app check:tier-reports           # ~65 s, fails when the committed reports drift from the sample
bun run --cwd apps/landing-app check:hreflang               # after build: every hreflang cluster in out/ is reciprocal and matches sitemap.xml
bun run --cwd apps/landing-app check:protected-pages        # after build: pages that earn search clicks keep their title and h1
bun run --cwd apps/landing-app generate:book-puzzles        # re-forge the committed puzzles of the printable books
bun run --cwd apps/landing-app i18n:sync                    # extract and strictly compile the Lingui catalogs
bun run --cwd apps/landing-app submit:indexnow --dry-run   # print the sitemap-derived URL list
bun run --cwd apps/landing-app submit:indexnow             # needs INDEXNOW_KEY, run after deploy
bun run --cwd apps/landing-app seo:report                  # needs GCP_SA_KEY and CRUX_API_KEY, run weekly by CI
```

The static export lands in `apps/landing-app/out`. Both `apps/landing-app/.next` and `apps/landing-app/out` are git-ignored.

## Structure

```text
src/
├── app/           # App Router routes, the two root layouts, global.css and the metadata routes (sitemap, robots, manifest)
├── @generic/      # site identity: name, origin, links, colours
├── analytics/     # the inline Microsoft Clarity script tag and its consentv2 snippet
├── chrome/        # root module: site document, header, footer, language switcher, text-size control
├── daily/         # the daily puzzle and its archive
├── difficulty/    # the tier pages, the playable tier board, tier names, order and clue counts
├── famous-puzzle/ # the named record grids and their walkthrough pages
├── home/          # the home page, its technique tiles and level boards
├── i18n/          # locales, Lingui activation, catalogs under locales/ and the client island's messages
├── indexing/      # buildIndexablePages (the one URL enumeration), the metadata registry, llms.txt, IndexNow
├── lesson/        # how to play, learn, hints, replay, tips and glossary
├── printable/     # the printable pages, booklet sizes and PDF labels
├── product/       # pages about the app itself, store badges, open-in-app and chat buttons, legal pages
├── puzzle/        # static puzzle board, givens parser, clue counter, shared-puzzle URL
├── rating/        # the rating guides, the committed sample, tier reports and their tables
├── seo/           # JSON-LD, page header, breadcrumbs, FAQ, metadata factory, locale URLs, alternates
├── solver/        # the solver page: entry grid, outcome, solution steps
├── story/         # the scroll story that opens the home page
└── technique/     # the technique pages' metadata, example and playable boards, narration, prev/next chain
```

### CSS

There are no CSS modules. `noPropertyAccessFromIndexSignature` forces `styles['x']` access, which the `dot-notation` lint rule then rejects, so every visible class lives in `src/app/global.css` and is referenced as a plain string. Variant state is expressed with `data-*` attributes and CSS attribute selectors rather than composed class names.

### Analytics

The site carries cookieless, anonymous analytics; the game carries none, and the published copy says exactly that. Do not widen either claim without changing the other.

`SiteDocument` (`src/chrome/component/site-document.component.tsx`), rendered by both root layouts, renders `<Analytics />` and `<SpeedInsights />` only when `LANDING_ANALYTICS` is `1`, and `<MicrosoftClarity />` only when `NEXT_PUBLIC_CLARITY_PROJECT_ID` is set too. Only the landing build in `deploy-production.yml` sets `LANDING_ANALYTICS`, so a local build, a pull request preview and a CI export contain no analytics at all. Clarity is an inline `next/script` snippet from `buildMicrosoftClarityScript`, which denies both `ad_Storage` and `analytics_Storage` through `consentv2`, so it never sets a cookie. There is no consent banner because nothing is stored.

Funnel events go through `track()` from `@vercel/analytics`, called from client islands that already exist: `island_opened` from the technique board island, `solver_used` from the solver workbench, `board_opened` from the difficulty board island, `book_downloaded` from the printable book picker, `comfort_scale_set` from the comfort control. Never add a `'use client'` boundary just to fire an event, and never send anything a reader typed — the technique name, the difficulty tier, the solver outcome kind, the book name and its puzzles per page, and the comfort step id are the whole payload vocabulary.

`TechniquePlayableBoard` takes the technique's name as a plain `techniqueName` string resolved by its server parent, because value-importing `SolutionTechniqueEnum` inside that island drags the whole `@suuudokuuu/techniques` package into every technique page's script list. Keep the enum a type-only import there.

### Home story

The home page opens with 729 glass tiles that tell one story while the reader scrolls: field, cube, board, hint, levels, dusk.

- `buildStoryData` derives every digit on screen from real puzzles at build time and throws when the opening clues do not match the slice of the cube they come from.
- `STORY_SCENES` in `src/story/constant/story-scenes.constant.ts` is the only place that sets how long a scene holds. The section height follows from it.
- `StoryFollower` writes the state to `data-*` attributes on `.story` and `<html>`, and `global.css` reacts to them. Words, header and buttons move with CSS `opacity` and `transform` only, so they stay on the compositor. Do not animate layout properties there.
- The stacked layout is the default. The sticky story applies only under `(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 30rem)`, which `global.css` and `StoryShell` repeat, so readers without JavaScript, with Reduce Motion or with a very short screen get every scene as a still picture with the same words.
- On an iPhone the live picture runs on behind Safari's status bar and address bar. Safari cuts sticky and fixed elements off at those bars, so there the frame is `position: absolute` and a scroll-driven `translate` keeps it in the window, `.story__canvas` reaches `--story-bleed` past the frame, and the header is `absolute` until the story is over. `viewport-fit=cover` in `SITE_VIEWPORT` allows it, and `body` keeps the content out of the notch.
- That layout needs Safari 26.4, the first version that runs scroll-driven animations off the main thread. CSS cannot ask for that, so `@supports (display: grid-lanes)`, new in the same version, stands in for it. Older versions keep the sticky frame, because there the picture trails the finger by up to 100 px.
- At the very top of the page Safari paints the status bar in the `body` colour. That is the only colour set by hand for the bars. A reader who comes from another page keeps the flat status bar that the sticky header there gave them, until they reload.
- three.js is imported after `load`, and only with hardware WebGL 2 and without Save-Data. Everybody else, Lighthouse in CI included, sees the stills cross-fade. Never import three.js, or a class that does, statically from a component.
- The stills in `public/story` are captures of the live scenes, 1 wide and 1 tall per scene. Capture them again after changing a pose, a colour or a camera.
- The canvas is decoration (`aria-hidden`). Everything it says is also in the words, and every action on it has a button or a link.

### Comfort scale

`--landing-scale` (defined in `:root`, default `1`) is the one control point for reader-driven text and board sizing. `html { font-size: calc(100% * var(--landing-scale, 1)); }` scales every `rem`-based size site-wide, and `--landing-cell-size` folds the same variable into its `clamp()` so the board grows with it too. `ComfortControl` (`src/chrome/component/comfort-control.component.tsx`) is the client-island stepper in `SiteHeader` that writes the chosen step's scale to that custom property via `element.style.setProperty` and persists the step id to `localStorage` under `COMFORT_SCALE.STORAGE_KEY` (`src/chrome/constant/comfort-scale.constant.ts`). `buildComfortScaleInitScript` (`src/chrome/util/build-comfort-scale-init-script.util.ts`) renders the same steps into a small inline `<script>` placed as the first child of `<body>` in the root layout, so a repeat visitor's saved scale applies before the rest of the page paints, with no flash and no server dependency. Without JavaScript the control renders as inert static buttons and every size falls back to the `1` default, so the exported HTML never changes.

## Hard Rules

### 1. One static route file per SEO page

Every SEO page lives at its own `src/app/(en)/<route>/page.ts`. Never collapse content pages into a dynamic `src/app/[slug]/page.tsx`. The `[locale]` segment only selects the language of a route that also exists in English, see Localization below. The daily sudoku archive is the other exception, because its URL set is a function of the build date: `daily-sudoku/[date]` and `daily-sudoku/archive/[month]` enumerate `DAILY_ARCHIVE_DATES` and `DAILY_ARCHIVE_MONTHS` through `generateStaticParams` with `dynamicParams = false`, render one shared body, and build their sidecars with a function in `src/daily/util`. See The daily sudoku below. A page is its route folder, its screen and its sidecar; add or delete the three together. `sitemap.ts` and future listing pages are the only legitimate enumeration endpoints.

### 2. Copy stays in the screen file

Per-page visible copy — section headings, prose, bullets, FAQ questions and answers, CTA text, legal text — is written inline as JSX in the page's screen, `src/<module>/screen/<page>.screen.tsx`. The route `page.ts` only exports the metadata and the screen, or in a `page.tsx` a one-line component when the screen needs a value from the route, such as the locale or the date. A reader must be able to grep a visible sentence and land on the one file that holds it. A localized page writes its copy with `<Trans>`, and both the English and the `[locale]` route render its screen.

The `<h1>` is the one exception: it lives in the sidecar as `headline` and is rendered by `PageHeader`. On articles it is also the `Article` schema headline. The home route renders a plain `<h1>` using `resolvePageHeadline(homePageMetadata)` so the hero has no updated-date line. Other routes use `PageHeader`.

Do not move body copy into registries, keyed content objects, string arrays, slug dispatchers, or prop bags. Do not build fixed JSX lists by mapping over arrays of strings just to shorten a file.

### 3. Registries hold metadata only

`src/indexing/constant/page-metadata-registry.constant.ts` aggregates page-owned metadata sidecars for `sitemap.ts` and listing pages. Allowed fields are stable metadata and relationships only: `path`, `title`, `metaTitle`, `metaDescription`, `publishedAt`, `updatedAt`, `changeFrequency`, `priority`, image descriptors, and relationship slugs.

Never allowed in a registry: FAQ bodies, hero bullets, section prose, comparison rows, benefit cards, CTA copy.

A route page never re-discovers itself with `.find(...)` against a registry. It imports its own sidecar directly.

### 4. Metadata sidecars are required and carry dates

Every page has a sidecar `src/<module>/metadata/<page>.metadata.ts` exporting a `PageMetadataInterface` object. `publishedAt` and `updatedAt` are required by the type, so TypeScript guarantees every page carries a freshness signal into `sitemap.ts`, into the `Article` schema, into the visible `<time>` line and into the Open Graph date tags. There are no fallback dates and no central last-modified map.

`title` is the short name used by breadcrumbs, prev/next chains and `llms.txt`. `headline` is the rendered `<h1>`, optional and falling back to `title`. `PageHeader` renders the `<h1>` and article routes render `ArticleSchema` explicitly with the same resolved value. Home and collection hubs omit `ArticleSchema`, so a page never states its own name twice. See `docs/seo-pages.md` §2.2.

```ts
export const howToPlayPageMetadata: PageMetadataInterface = {
  path: "/how-to-play",
  title: "How to play Sudoku",
  headline: "How to Play Sudoku",
  metaTitle: "How to play Sudoku — Suuudokuuu",
  metaDescription: "Learn the rules of Sudoku and the solving techniques that get you unstuck.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-08-11T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.8,
};
```

The route exports `export const metadata = buildPageMetadata(howToPlayPageMetadata);` and the registry imports the same sidecar. Metadata is never hand-assembled in a route file.

### 5. Composition shells provide chrome only

A shell may own layout, header, footer, breadcrumbs, JSON-LD placement, and spacing. It accepts explicit metadata and JSX `children`. A shell must never branch on slug, look content up from a registry, choose a page variant from a map, or receive a prop bag holding page-specific copy.

### 6. Multi-entry content is one typed list

Repeated authored content (FAQ entries, how-to steps, feature lists, breadcrumb items) is a `const` list in the screen, passed to the component that renders it:

```tsx
const FAQ_ENTRIES = [
  { question: "Is Suuudokuuu free?", answer: "Yes. The game is free, ad-free and works offline." },
];

const HomePage = () => <FaqPage entries={FAQ_ENTRIES} heading="Suuudokuuu FAQ" />;
```

For JSON-LD the component turns each node into a plain string with `extractNodeText`; for visible output it renders the node directly, so the schema and the visible copy share one source of truth.

A list whose entries use `buildLocalizedPagePath`, `t`, `<Trans>`, a prop or a local value goes inside the component. Module-level code runs before a locale is active, so a localized path would be the English one; lint rejects it. No component reads or filters its `children`.

### 7. JSON-LD goes through `<JsonLd />`

Never hand-write `<script type="application/ld+json">`. `JsonLd` rewrites every opening angle bracket in the serialized payload to its escaped JSON form (backslash, `u003c`), so schema text can never terminate the script element.

### 8. Static-only rendering

No `headers()`, `cookies()`, `searchParams`-driven branching, route handlers, middleware, or server actions. `output: 'export'` fails on all of them. Everything the site renders must be knowable at build time.

Two differences from the fleet standard are agreed with the owner (2026-12-27, #940):

- **Cache Components stays off.** Next.js refuses it together with a static export, and no page has work to do on request. On the five pages compared, sizes are the same with and without it. A server build on Vercel would start functions for crawlers and unknown addresses.
- **English and the other languages keep two route folders**, `(en)` and `[locale]`. English at `/` from one `[lang]` folder needs rewrites, which a static export does not support, or moving the built files after every build.

Metadata routes (`sitemap.ts`, `robots.ts`, `manifest.ts`) compile to route handlers, so each one must export `export const dynamic = 'force-static';`. The build fails without it. If one of them ever becomes host- or locale-dependent it must switch to `force-dynamic`; a time-based `revalidate` on a metadata route is never correct.

Root-level files that are not routes — `llms.txt` and the IndexNow key file — are written into `public/` by `scripts/generate-indexing-files.ts` before `next build`, because a static export cannot serve them from a route handler and the key must come from an environment variable rather than the repository. Both are git-ignored.

### 9. One URL enumeration

`buildIndexablePages()` in `src/indexing/util/build-indexable-pages.util.ts` is the only enumeration of the site's URLs. `sitemap.ts`, `llms.txt` and `scripts/submit-indexnow.ts` all derive from it. Never build a submitted or sitemap URL list from `PAGE_METADATA_REGISTRY`; other registry readers, such as the site header and the Open Graph image generator, do not produce URL lists — two enumerations drift, and a submitted set that no longer matches the crawlable set corrupts search-console signals. See `docs/seo-pages.md` §4 and `docs/indexing.md`.

### 10. No network fonts

Do not add `next/font/google`. Offline CI builds must not depend on font downloads. Use the system font stack in `src/app/global.css`.

### 11. Brand constants live in one module

Site name, origin, description and theme color live in `src/@generic/constant/site-*.constant.ts`, the locales in `src/i18n/constant`. Do not re-declare the origin or the site name anywhere else. URLs are built with `buildLocaleUrl`, canonical and hreflang with `buildAlternates` / `buildLanguageAlternates`.

### 12. A localized page is published only when it is fully translated

There is no English fallback under a locale URL. See Localization below.

## Localization

English is served from the site root. Every other locale is served under `/<locale>`, where the segment is the lowercase BCP 47 tag and the hreflang value is the tag itself: `es` is `/es`, `pt-BR` is `/pt-br`. The codes follow the app's thirteen languages: `uk`, `ar`, `bn`, `zh`, `en`, `fr`, `de`, `hi`, `id`, `pt-BR` (the app's `pt` catalog), `es`, `sv` and `ur`.

- `SUPPORTED_LOCALES` in `src/i18n/constant/supported-locales.constant.ts` lists only the locales that have a landing catalog. Adding a locale means appending its code there and to `LOCALE_NAMES`, running `i18n:sync`, and translating its `messages.po`.
- A page is published in a locale when its sidecar has a `translations.<locale>` entry carrying the translated `title`, `headline`, `metaTitle` and `metaDescription`. `getPageLocales` turns that into the page's locale list, which drives `generateStaticParams` in the `[locale]` route, the hreflang alternates, the sitemap, `llms.txt`, IndexNow and the header's `LanguageSwitcher`. Sidecars stay plain strings, because scripts and Playwright specs import them without the Lingui macro transform. The pages of the guide catalog type their sidecar `GuidePageMetadataInterface`, which requires exactly the guide locales; a localized technique page uses `TechniquePageMetadataInterface`.
- Body copy goes through Lingui macros. `lingui compile --strict` (run by `i18n:sync`, so by `bun run i18n:check` in CI) fails on any untranslated message, and `lingui/no-unlocalized-strings` lints the localized modules listed in the root `.oxlintrc.json`; add a page's screen and components there when localizing it.
- A catalog locale translates every message of its catalog, so pages with different locale sets need different catalogs. There are three server catalogs:
  - `messages` (`lingui.config.ts`) holds everything outside the other lists and is translated in every supported locale.
  - `guide/messages` (`lingui.guide.config.ts`) is translated only in `GUIDE_LOCALES`: `ar`, `de`, `es`, `fr`, `pt-BR` and `uk`, plus the `en` source. It serves `/hardest-sudoku-puzzles`, its seven puzzle pages and `/guides/sudoku-difficulty-rating`. `activateLocale` merges it into the locale's messages, and a message that both catalogs hold takes its `messages` translation.
  - `technique/messages` (`lingui.technique.config.ts`) is translated only in `TECHNIQUE_LOCALES`: `ar`, `es` and `uk`, plus `en`. It holds the localized technique pages and the parts only technique pages render, listed file by file in `TECHNIQUE_MESSAGE_SOURCES`. A technique screen joins that list when it is localized; until then it stays plain English text.
- To move a page into the guide catalog, add the files that only it uses to `GUIDE_MESSAGE_SOURCES` in `src/i18n/constant/guide-message-sources.constant.ts`, which both configs read. A file that an English-only page shares with a guide page belongs there too, because English loads both catalogs. A file that a page localized in every locale uses stays in `messages`. A locale without a guide catalog must not appear in the `translations` of a guide page.
- `SiteDocument` renders `<html lang dir>`, with `dir="rtl"` for `RIGHT_TO_LEFT_LOCALES` (`ar`, `ur`), and activates the locale for server components through `activateLocale`. A localized page component calls `activateLocale` too, because Next renders layouts and pages independently. `extractNodeText` resolves `<Trans>` children through the active locale, so FAQ and feature JSON-LD stay in the page's language.
- Strings are resolved on the server wherever a client component can take them as props (header controls, the board's play button). Only the live boards translate on the client: their strings live in the files listed as `CLIENT_MESSAGE_SOURCES` in `lingui.config.ts`, which compile into a separate `client/messages` catalog. The difficulty and technique live boards import `CLIENT_MESSAGES` themselves and build their own `setupI18n` instance for the document's `lang`, so the Lingui runtime and every client catalog load with the on-demand live-board chunk and never with the page. The solver workbench, which renders eagerly, is wrapped in `IslandLocaleProvider` instead. Pages without a live board ship no Lingui runtime and no messages.
- `bun run --cwd apps/landing-app check:hreflang` reads `out/` after a build and fails unless every page lists itself and an `x-default` that points to its English URL, every alternate exists in the export and declares the same cluster, and `sitemap.xml` carries exactly the same clusters. The web E2E workflow and the production deploy run it after the landing build.
- Localized today, in every app locale: the home page, the `/sudoku` hub and its seven tier landers, `/how-to-play`, and the `/printable` hub and its seven tier pages. Localized in the guide locales: `/hardest-sudoku-puzzles` and its seven puzzle pages, and `/guides/sudoku-difficulty-rating`. Localized in the technique locales: full house, naked single, hidden single, pointing pair, box line reduction, naked pair, hidden pair and X-Wing. The solver's step narration exists only in English, so a translated puzzle page links to the steps on the English page. Localized screens are the ones the `lingui/no-unlocalized-strings` override in the root `.oxlintrc.json` lists; English-only screens share the `lesson`, `printable` and `rating` folders.
- Sudoku boards stay left to right in every language, like the app and the PDFs; `.sudoku-board` sets the direction and its caption follows the page.
- Shared primitives localize themselves from the active locale (`getActiveLocale`): `PageHeader`, `ArticleSchema`, `ItemListSchema` and `PageChainLink` take the English sidecar and read its translation, and every internal link goes through `buildLocalizedPagePath(pageMetadata)`, which points at the reader's locale when that page is published in it and at the English page otherwise.
- `scripts/generate-printables.ts` writes every book in every layout per entry in `PRINTABLE_PDF_LABELS` (`src/printable/constant/printable-pdf-labels.constant.ts`): English under `/printable`, the others under `/<locale>/printable`. Latin-script locales use the standard PDF fonts. The page drawing lives in `scripts/utils/create-printable-document.util.ts`, and the locales in its `EMBEDDED_FONTS` (`ar`, `uk`) embed a subset of an `@expo-google-fonts` family instead; Inter, Noto Sans, PT Sans and Arimo lose glyphs when `@pdf-lib/fontkit` subsets them, so render a new family before you use it. Arabic is shaped by `@pdf-lib/fontkit`, which reverses the whole line, so the script reverses Latin and digit runs first; GPOS positioning is not applied, so an Arabic font must carry its letters with their dots as whole glyphs and labels stay free of vowel marks. `resolvePrintablePath` picks the localized file when it exists and the English one otherwise.
- `LanguageSwitcher` is a `<details>` disclosure inside the `Language` navigation, so thirteen languages fit the header and the menu works without JavaScript.
- `SiteMenu` holds the header links and the language switcher. Under 64rem it is a native popover behind one button that shows every language at once, so the header stays one row; from there on CSS shows the same elements in the row. The text-size control stays outside it, because the accessibility, seniors and large-print pages point to it.
- A technique's name in a link, a breadcrumb or the prev/next chain is the `title` of its page in the reader's language: take the sidecar from `TECHNIQUE_PAGES` and pass it to `localizePageMetadata`, so a name is translated once, in the sidecar.
- Arabic text writes a cell such as r4c5 between U+2066 and U+2069, or the punctuation after it moves to the wrong side.
- Not localized yet: the other technique pages, the other guides, solver and the other English-only pages; the famous puzzle PDFs; Open Graph images (a localized page reuses the English image); the solver step narration and the chain and branch steps of the technique walkthroughs; the large-print and blank-grid PDFs and the `bn`, `hi`, `ur` and `zh` booklets; and the store badge artwork.

## Adding a page

1. Create the sidecar `src/<module>/metadata/<page>.metadata.ts`, the screen `src/<module>/screen/<page>.screen.tsx` and the route `src/app/(en)/<route>/page.ts`.
2. Export `metadata` from the route with `buildPageMetadata(<page>Metadata)`, and the screen as its default export.
3. Register the sidecar in `src/indexing/constant/page-metadata-registry.constant.ts`.
4. Write the body copy inline in the screen.
5. Add JSON-LD with the schema components where it applies.
6. Run the root validation sequence.

## Technique pages and the worked-example pipeline

Every page under `src/app/(en)/techniques/<slug>` renders a board that comes from the real solver rather than from hand-drawn markup.

```tsx
const EXAMPLE_BOARD = "..7..1..2..8..7..1912..3745...";

<TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.HiddenQuad}>
  Caption prose describing what the solver found.
</TechniqueWorkedExample>;
```

`TechniqueWorkedExample` is the only worked-example entry point a page uses. It calls `buildTechniqueExample(board, technique)` during static generation and feeds both the prerendered table and the live board from that one board string, so the two can never drift.

`buildTechniqueExample` executes once during static generation. It parses the 81-character board with `Sudoku.fromString`, builds a `TechniqueManager` over `createTechniqueStrategies()` filtered down to the single requested technique, and calls `findNextStep()`. The returned `TechniqueResultInterface` supplies the highlighted pattern cells, the placement or the eliminations, and the candidate list of every blank cell. If the detector does not report the expected technique the util throws and the build fails, so copy and diagram can never drift.

Filtering the registry matters. `findNextStep` returns the first strategy in the given order that fires, so an unfiltered manager can only ever report the simplest technique available on a board. Several techniques, `HiddenQuad` above all, can never be the simplest step on any legal position, and a filtered registry is the only way to observe them.

To add a technique page:

1. Find a board where the technique fires. Boards from `packages/techniques/test/**/*.test.ts` work, and so does any real solve position.
2. Create `src/technique/metadata/<slug>-page.metadata.ts` with `...buildTechniquePageNames(SolutionTechniqueEnum.<Member>)` in place of `title` and `headline` and a keyword-first `metaTitle`, and register it in `page-metadata-registry.constant.ts`.
3. Copy the structure of an existing technique page: a `PageHero` with `TechniquePageHeader metadata=`, a `page-hero__lead` that says in one or two short sentences what to look for and what to erase, and `TechniqueWorkedExample`, whose caption stands beside the board on a wide screen, then below the hero the definition as a plain paragraph, the prose, `HowTo` with its `steps`, a mistakes list, `FaqPage` with its `entries`, `Sources` and `TechniqueNavigation`. `SOURCES` holds at least two pages you opened and that say what the page cites them for; the header puts the same list into the `Article` schema.
4. Pass the page’s `SolutionTechniqueEnum` member as the `technique` prop to `TechniqueNavigation`. Its previous and next links derive from `TECHNIQUE_LADDER`; never hand-wire neighbouring sidecars.
5. Write 600 to 900 words of copy inline. Use typographic apostrophes; `react/no-unescaped-entities` rejects raw `'` in JSX text.
6. A screen may be long: `max-lines-per-function` is off for screens, because a page is one long piece of text and markup.

## The playable-board island

`TechniqueWorkedExample` (server) renders `TechniqueExampleBoard` inside `TechniquePlayableBoard` (client). The prerendered table is the baseline and the SEO artefact; the live board is an opt-in island.

- The static `<table class="sudoku-board">`, its candidate grid, and the `solver-output` list are always in the exported HTML. They stay in the DOM after the island mounts. CSS hides the table while `.field-game` is on the page, the list stays beside the live board, and “Back to the worked example” closes the live board. Both boards have the same cell size and the same row and column labels. View-source is the crawlability contract; never move the table behind a client-only render.
- The island mounts on user intent, not on visibility. `TechniquePlayableBoard` ships one button and its state; the engine arrives through `next/dynamic(..., { ssr: false })` when the reader presses “Show me step by step”. On-visible gating would charge every scrolling reader the full `field-core` + `field-dom` + `techniques` + `generator` payload for a widget most readers never touch, so intent gating is the rule here. The island chunk must never appear in the page's script or preload list.
- `TechniqueLiveBoard` owns the engine and plays the `script` that `buildTechniqueExample` made at build time, so the walkthrough always matches the static solver output. The engine starts with the notes of every blank cell as its `candidates` and not with `showAutoCandidates: true`, because that mode wipes the notes when the reader presses Notes. They are normal notes: erasing a digit does not bring them back, Undo does. The walkthrough starts with the board, and CSS hides the number pad until “Try it yourself” stops it.
- `field-dom` ships no strings. `buildFieldLabels` in `src/technique/util/build-field-labels.util.ts` supplies every control label. `TechniqueWorkedExample` resolves the button labels and the step sentences (`buildTechniqueNarrations`) on the server and passes them down as plain strings, so a translated page adds nothing to the island's download. The sentences come from the same solver result as the table. A page whose pattern needs reasoning that the solver output does not carry passes its own `stepTexts`, exactly one sentence per step.
- Theming happens by overriding `--field-*` custom properties on `.technique-embed__live` in `global.css`. The packaged stylesheet is wrapped in `@layer field-dom`, so the unlayered landing rules win. Map every colour to the existing `--landing-*` token so the live board matches the static table.

## The solver's puzzle entry

`readPuzzleEntryCells` counts the cells of the pasted text itself. When that is not 81, `parsePuzzleText` from `@suuudokuuu/encoder` looks for a puzzle inside the text, such as a link from another site or a grid under a title. It is the same reader the app's import screen and the MCP tools use. The count stays because the panel shows it, and because it accepts `x` as a blank: the shared reader rejects `x`, which in free text is part of "9x9" or "X-Wing".

## The difficulty board island

Every `/sudoku/<tier>` lander renders `DifficultyBoard difficulty=` in its `PageHero`, beside the heading on a wide screen and right under it on a phone. The play button covers the board, so a tap anywhere on it starts the game, with the tapped cell selected (`findTappedCellIndex`). `focusCellIndex` marks one cell with its row and column and selects it, as on `/learn-sudoku`. The home page continues the board of its story in `PlayablePuzzleBoard`. It is the same intent-gated pattern as the technique island, sized for a first screen on mobile.

- `DifficultyBoard` (server) calls `forgeSerializablePuzzle(difficulty, seed)` from `@suuudokuuu/puzzle-forge` during static generation, the exact call the app makes, so a tier's board comes from that tier's band or, for Hell and Infinity, from the same corpus. The fixed seed keeps every export identical. The static `PuzzleBoard` table is in the exported HTML, so the board costs no layout shift and no script. Both boards share the cell and digit size, so the game starts in place. `revealBoard` then scrolls the live board under the header when its controls do not fit the window.
- `DifficultyPlayableBoard` (client) ships only the play button. Pressing it loads `DifficultyLiveBoard` through `next/dynamic(..., { ssr: false })`, which builds a `FieldEngine` from the same puzzle and solution; the static table stays in the DOM and is hidden by CSS once `.field-game` mounts. `New <tier> puzzle` dynamic-imports `@suuudokuuu/puzzle-forge` on click, so neither the engine nor the forge and its corpora ever enter a page's script list.
- Every play link for a tier goes through `buildDifficultyPlayUrl(difficulty)`, which appends `?difficulty=<DifficultyEnum value>` to `SITE_PLAY_URL`. The app's `/play` route validates that parameter with `DifficultySchema` and stores it as the selected difficulty without starting or replacing a run.

## The printable books

A level book holds `PRINTABLE_BOOKLET_SIZE` puzzles, and the mixed book `sudoku-book` starts easy and gets harder. Both come in every layout of `PRINTABLE_LAYOUTS`, with a cover, page links, bookmarks and the solutions at the back.

- `PrintableBookPicker` is the one way to choose a book, on the hub, the level pages and the large-print page. Each page passes only what it starts with. Its download link is a plain link to a built file, so it works without JavaScript.
- The puzzles are committed in `printable-book-puzzles.constant.ts`. `generate:book-puzzles` forges them from fixed seeds and keeps only boards inside their level's band. Hell and Infinity come from `@suuudokuuu/hell-corpus`. `generate-printables.ts` stops the build when a puzzle does not have exactly one solution.
- `computePrintableGridPlacements` places the grids both in the PDF and in the page preview, so the preview cannot show a different page than the print. The page is A4 with margins that also fit US Letter.
- Page counts come from `countPrintableBookPages`. Never write one into copy by hand.

## Protected pages

`src/seo/constant/protected-pages.constant.ts` holds the title and `<h1>` of the pages that earn most of the clicks from search. `check:protected-pages` fails the web E2E workflow and the production deploy when the export says something else, and the weekly SEO report marks a page on the list that loses ground. To change one of these titles, edit the list in the same pull request and write down why.

## The daily sudoku

`/daily-sudoku` shows the build day's puzzle and `/daily-sudoku/<YYYY-MM-DD>` keeps every day from `DAILY_ARCHIVE_START_DATE` (`src/daily/constant/daily-archive-dates.constant.ts`) up to the build date, paginated by `/daily-sudoku/archive/<YYYY-MM>`. Every board comes from `forgeSerializablePuzzle(getDailyDifficulty(date), getDailyPuzzleSeed(date))`, the exact call the app's daily challenge makes, so the page and the app show the same grid for a UTC date. The archive is derived, never stored: a past day renders the same board on every build.

The build date is `LANDING_BUILD_DATE` when it is a `YYYY-MM-DD` string, else today in UTC. The production workflow sets it and turbo hashes it, so a cached landing build is never replayed on a later day, and a daily `schedule` trigger on `deploy-production.yml` rebuilds and deploys the latest release. Web E2E pins `LANDING_BUILD_DATE` to a fixed day (build with the same value to reproduce `check:content-overlap` locally), so the content-overlap baseline, the daily JSON-LD spec and the cached build do not change with the calendar; to move it, change the date there, rebuild the landing export with the same `LANDING_BUILD_DATE`, and rerun `check:content-overlap --write-baseline` in the same commit. Each day page runs one `SolvePathBuilder` solve at build time; the month and recent-day lists read only the date and the tier.

## Guide pages and the generated solve data

The guides under `src/app/(en)/guides` publish measured numbers, never hand-written ones. `TierLadderTable` and `TechniqueFrequencyTable` read `TIER_TECHNIQUE_REPORTS` during static generation; the reports are committed in `tier-technique-reports.constant.ts` and both guides read that same data.

`RATING_SAMPLE_PUZZLES` in `src/rating/constant/rating-sample-puzzles.constant.ts` is a committed, fixed sample of `RATING_SAMPLE_SIZE` rated puzzles per difficulty, each entry a `{ puzzle, rating, isRatingCeiling }` record. Sourcing is random and the Hell corpus is large, so the sample is frozen in source to keep every build deterministic and every published number reproducible. The file is written by `scripts/generate-rating-sample.ts` (`bun run --cwd apps/landing-app generate:rating-sample`): the five generated tiers come from `forgePuzzle(difficulty)` in `@suuudokuuu/puzzle-forge`, retried until the board is in band so the sample proves the tier contract; the Hell entries are spread evenly across `@suuudokuuu/hell-corpus`, which carry a verified rating. The same script writes the derived reports, and `check:tier-reports` checks them against the fixed sample. Regenerating the sample changes every number on both guides, and the six rated difficulty landers, so treat it as data, not as code to tidy.

The sample, the tier reports and both guide tables cover the six tiers in `RATED_DIFFICULTY_LADDER`, typed `RatedDifficultyType`; `DIFFICULTY_LADDER`, `DIFFICULTY_NAMES` and `DIFFICULTY_PAGE_METADATA` cover every `DifficultyEnum` member. Infinity is deliberately outside the rated sample: its puzzles carry the SE ratings independent raters publish, above `SE_RATING_CEILING`, and our technique ladder cannot finish any of them, so they would put unmeasured numbers into tables that promise measured ones. The Infinity lander and booklet read their facts from `src/difficulty/constant/infinity-*.constant.ts`, which derive the rating and clue ranges from `@suuudokuuu/hell-corpus`, and its book prints the first `PRINTABLE_BOOKLET_SIZE` records of that corpus unchanged. Keep each entry on one line: the generator emits tier arrays at top level precisely so a full entry fits inside the 140-column print width and the file stays under the `max-lines` limit.

Clue counts come from `DIFFICULTY_BANDS` in `@suuudokuuu/puzzle-forge` via `getDifficultyClueCount`. Never read `defaultSudokuConfig.difficultyBlankCells` for a published number: that table is frozen legacy inference for pre-band shared links and no longer describes generated puzzles.

`solvePuzzleLogically` is a thin adapter over `TechniqueManager.solveLogically()` from `@suuudokuuu/techniques`, which threads one `CandidateContext` through the whole solve. The shared driver reports `solved`, `stuck` or `contradiction` and stops; the landing wraps it so it can enumerate every technique a board uses: it applies the placements the shared driver found, and when the outcome is not `solved` it fills one cell from the solution and runs the shared driver again from there. Anything that needed such a fill is reported as past the technique ladder. Guides must never present that outcome as proof a puzzle needs guessing — it means the required technique is not implemented yet.

Prose on these pages reads its numbers from `getTierTechniqueReport(difficulty)` rather than repeating literals, so copy cannot drift from the tables. `formatSeRatingRange(report)` returns a report’s measured SE spread as plain text; call it directly in JSX so FAQ JSON-LD can extract its numbers. `TierBandRequirement` renders the band contract the forge enforces; use them instead of writing a rating or a band into copy by hand. `HowTo` renders the visible step list. Pass `withSchema` to publish HowTo JSON-LD from the same `steps`.

## Knip

Next.js route files and the SEO primitives are declared as entry points for this workspace in the root `knip.json`. Add new reserved App Router file names there if Next introduces them; do not silence real dead code by widening the globs.
