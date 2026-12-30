# SEO Content Page Architecture

Read this before authoring or editing any route under `src/app`, any primitive under `src/seo`, any content module under `src`, or `sitemap.ts` / `robots.ts` / `manifest.ts`.

`apps/landing-app/AGENTS.md` stays the rules-of-record summary. This document is the long form: why each rule exists, which primitive answers which concern, and the checklist for adding a page.

The site is a fully static Next.js App Router export (`output: 'export'`). Every route renders at build time with no request context, so every rule below is written for build-time-knowable content.

---

## 1. Page anatomy

A content page is always the same five parts. Nothing else is a page.

```text
src/<module>/metadata/<page>.metadata.ts   the sidecar: path, titles, dates, changeFrequency, priority
src/<module>/screen/<page>.screen.tsx      the page: JSON-LD, breadcrumbs, all body copy
src/app/(en)/<route>/page.ts               the route: metadata export and the screen as default export
```

1. **Route file** — `src/app/(en)/<route>/page.ts`, one per URL, exporting `metadata` and the screen as its default export. When the screen needs a value from the route, such as the locale or the date, the default export is a one-line component that passes it, in a `page.tsx`.
2. **Metadata sidecar** — `src/<module>/metadata/<page>.metadata.ts`, one exported `PageMetadataInterface` object.
3. **Registry entry** — the sidecar is imported into `src/indexing/constant/page-metadata-registry.constant.ts` so `sitemap.ts` sees it.
4. **Page header** — `PageHeader metadata= breadcrumbs=`, which emits the visible trail and the `BreadcrumbList` JSON-LD from that list, plus the `<h1>` and the visible updated date from the sidecar. Article routes render `ArticleSchema` explicitly; home and collection hubs omit it.
5. **Schema and cross-links** — the schema primitives the page needs, plus in-prose `<Link>`s to sibling pages, always resolved through the neighbour’s sidecar (`href={xWingPageMetadata.path}`), never through a hardcoded string.

`src/technique/screen/x-wing-page.screen.tsx` is the reference technique page, `src/difficulty/screen/hard-sudoku-page.screen.tsx` the reference difficulty lander, `src/printable/screen/printable-hard-sudoku-page.screen.tsx` the reference article-schema page, `src/solver/screen/solver-page.screen.tsx` the reference tool page, and `src/app/[locale]/page.tsx` with `src/home/screen/home-page.screen.tsx` the reference localized page.

---

## 2. Rules

### 2.1 One static route file per SEO page

Every page lives at its own `src/app/(en)/<route>/page.ts`; a localized page adds `src/app/[locale]/<route>/page.tsx`. Never collapse content pages into a dynamic `src/app/[slug]/page.tsx`, and never generate a family of pages from a slug-keyed content map. A page is its route folder, its screen and its sidecar; add or delete the three together. The dated daily sudoku archive is the one content family on a `generateStaticParams` route, because its URLs are a function of the build date rather than authored pages; every dated page renders the same body and no copy is keyed by date.

The reason is not aesthetic. A dynamic route makes the content invisible to `grep`, hides which URLs actually exist behind a `generateStaticParams` array, and pushes per-page copy into a registry — which then has to grow a shape wide enough for every page in the family, and every page pays for every other page’s fields.

`sitemap.ts`, the technique hub, the difficulty hub, and the printable hub are the only legitimate enumeration surfaces. They enumerate metadata, never body copy.

### 2.2 The metadata sidecar is mandatory and carries dates

Every page has a sidecar `src/<module>/metadata/<page>.metadata.ts` exporting one `PageMetadataInterface`:

```ts
export const xWingPageMetadata: PageMetadataInterface = {
  path: "/techniques/x-wing",
  ...buildTechniquePageNames(SolutionTechniqueEnum.XWing),
  metaTitle: "X-Wing Sudoku Technique — The Two-Line Fish Pattern",
  metaDescription:
    "An X-Wing traps a digit in the same two lines across two rows or columns, letting it be erased everywhere else those lines cross.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-08-11T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
};
```

`publishedAt` and `updatedAt` are non-optional in `PageMetadataInterface` on purpose. TypeScript, not review discipline, guarantees that every page carries a freshness signal into `sitemap.ts`, into `ArticleSchema`, into the visible `<time>` line under the `<h1>`, and into the `article:published_time` / `article:modified_time` Open Graph tags. There is no fallback date anywhere and no central last-modified map — a map like that goes stale silently, because nothing fails when an author forgets to touch it.

`title` and `headline` are two different names for two different jobs, and each one exists exactly once:

- `title` is the **short** name: the breadcrumb crumb, the prev/next chain label, the `llms.txt` link text. Keep it terse.
- `headline` is the **rendered `<h1>`**, and it is optional; when it is absent the `<h1>` falls back to `title`. `ArticleSchema` reads the same resolved value through `resolvePageHeadline`, so the structured-data headline and the visible headline cannot drift — they are the same string.

Neither is ever retyped in the page. `PageHeader` renders the `<h1>` from the sidecar. The home route renders `<h1>{resolvePageHeadline(homePageMetadata)}</h1>` directly to omit the updated-date line.

Where a family of pages shares a name that also exists as a display name outside any sidecar, the map is the authority and the sidecar derives from it:

- `TECHNIQUE_NAMES` (exported by `@suuudokuuu/techniques`) is the one authority for technique display names — the narration renderer and the solver step list need `SolutionTechniqueEnum → name` on pages that are not the technique's own page, and `Guess` has no page at all. `buildTechniquePageNames(technique)` reads that map and returns `{ title, headline }`, so a technique page never types its own name.
- `DIFFICULTY_NAMES` (`src/difficulty/constant/difficulty-names.constant.ts`) is the one authority for tier names, used by the generated tables. `buildDifficultyPageTitle(difficulty)` turns it into the `/sudoku/<tier>` sidecar title.

The page then reads the sidecar directly:

```tsx
export const metadata: Metadata = buildPageMetadata(xWingPageMetadata);
```

Rules that follow from this:

- A page never hand-assembles a `Metadata` object. `buildPageMetadata` owns canonical, hreflang, Open Graph, Twitter, and the date tags, so a new metadata field is added once instead of 49 times.
- A page never rediscovers itself with `PAGE_METADATA_REGISTRY.find(...)`. It imports its own sidecar directly.
- A page links to its neighbours through their sidecars, so a path rename is a one-line change that TypeScript propagates.

### 2.3 Registries hold metadata only

`src/indexing/constant/page-metadata-registry.constant.ts` imports every sidecar and exports `PAGE_METADATA_REGISTRY`. That is its whole job: enumeration for `sitemap.ts` and, later, listing pages.

Allowed in a registry: `path`, `title`, `metaTitle`, `metaDescription`, `publishedAt`, `updatedAt`, `changeFrequency`, `priority`, image descriptors, and relationship references between pages.

Never allowed in a registry: FAQ questions or answers, how-to steps, hero bullets, section prose, comparison rows, feature lists, CTA copy, or anything else a reader sees. If it renders, it belongs in the page.

### 2.4 Body copy lives in the page that renders it

Section headings, prose, list items, FAQ entries, how-to steps, captions, and CTA text are written inline as JSX in the page's screen. A reader must be able to grep a visible sentence and land on the one file that holds it.

The `<h1>` is the one exception, and §2.2 explains why: it is also the `Article` headline, so it lives in the sidecar as `headline` and is rendered by `PageHeader`. It is still greppable, one file across from the copy it heads.

The entry lists of §2.5 live in the same screen. Do not move copy out of it, into shared constants or keyed content objects, and do not build a fixed list by mapping over an array of strings just to shorten a file. Long content pages are expected to be long; that is why `max-lines-per-function` is off for screens.

Iteration over data is fine and unrelated: `TierLadderTable` maps over solver-generated reports, `PuzzleBoard` maps over parsed grid rows, and hub pages map over nothing at all. The line is authored prose versus computed data.

Values that must not drift from generated output are the exception that proves the rule: guide prose reads its numbers from `getTierTechniqueReport(difficulty)` and difficulty landers read clue counts from `getDifficultyClueCount(difficulty)`, so a regenerated sample updates the sentence and the table together.

### 2.5 Typed entries: one source for the schema and the visible copy

Multi-entry authored content (FAQ entries, how-to steps, feature bullets, breadcrumb items) is a typed list the parent component reads. The list is a `const` in the screen file, above the component. A list whose entries use `buildLocalizedPagePath`, `t`, `<Trans>`, a prop or a local value goes inside the component: code at module level runs before a locale is active, so a localized path would be the English one there. Lint rejects `buildLocalizedPagePath` and `getActiveLocale` outside a function.

```tsx
const FAQ_ENTRIES = [
  {
    question: "Does an X-Wing place a digit directly?",
    answer: "No. It only proves that a digit cannot appear in certain cells.",
  },
];

const XWingPage = () => <FaqPage entries={FAQ_ENTRIES} heading="X-Wing FAQ" />;
```

Plain copy is a string. Copy with links, emphasis or a `<Trans>` is JSX, so the visible output keeps its markup.

The parent does two jobs from the same list:

- For JSON-LD it turns each node into a string with `extractNodeText(node)` (`src/seo/util/extract-node-text.util.ts`), which reads a node down to its strings and numbers and collapses whitespace.
- For visible output it renders the node **directly**.

That is what makes the schema and the visible copy incapable of drifting: both outputs come from one list. Never pass a second, plain-text copy of an entry for the schema.

| Primitive                   | Entries                             | Emits JSON-LD                                     | Emits visible output                        |
| --------------------------- | ----------------------------------- | ------------------------------------------------- | ------------------------------------------- |
| `FaqPage`                   | `entries` of `{ question, answer }` | `FAQPage`                                         | yes, an `<h2>` plus a `<details>` accordion |
| `HowTo`                     | `steps` of `{ name, text }`         | `HowTo`, with `withSchema`                        | yes, an ordered list                        |
| `SoftwareApplicationSchema` | `features`, one node each           | `SoftwareApplication` with `featureList`          | yes, a feature `<ul>`                       |
| `PageHeader`                | `breadcrumbs` of `{ label, path? }` | `BreadcrumbList` (through `BreadcrumbListSchema`) | yes, a `<nav><ol>` trail                    |
| `Breadcrumbs`               | `items` of `{ label, path? }`       | `BreadcrumbList` (through `BreadcrumbListSchema`) | yes, a `<nav><ol>` trail                    |
| `BreadcrumbListSchema`      | `items` of `{ label, path? }`       | `BreadcrumbList`                                  | no, schema only                             |

`ArticleSchema` takes no list: its headline, description, dates, and image are single values whose one source of truth is the metadata sidecar, so it takes the whole sidecar as `metadata`. Article routes render it explicitly from the same sidecar used by `PageHeader`; the header itself emits no Article schema. Home and collection hubs omit `ArticleSchema`.

The home page is the one content page with no `PageHeader` and no `Article` schema: it is a `WebSite` plus `SoftwareApplication` surface, not an article, and a product landing page does not want a “Updated …” line above the fold.

Prefer `Breadcrumbs` over `BreadcrumbListSchema` unless a page renders the trail itself in a different shape.

A component that only places its content takes `children` and renders them. `PrintableDownloadCard` puts the `<li>` facts of a page above its own paper line that way. No component reads or filters its `children`: `react/no-react-children` is on.

### 2.6 Composition shells provide chrome only; children beat prop bags

A shell may own layout, header, footer, breadcrumb placement, JSON-LD placement, and spacing. It accepts explicit metadata and JSX `children`.

A shell must never branch on slug, look content up from a registry, pick a page variant from a map, or take a prop bag holding page-specific copy. If the content differs by route, the route composes it.

The same rule applies one level down, to every primitive:

- Primary content is `children`. `TechniqueSummary`, `TechniqueWorkedExample`, `PuzzleBoard`, `TierLadderTable`, and `TechniqueFrequencyTable` all take their caption or body as `children`, not as a `caption`/`title`/`content` node prop.
- `render*` props are not used here, and a `ReactNode` prop only where the component also derives structured data from it (§2.5). If a component needs two distinct content regions, it needs two components.
- Boolean props do not accumulate. Two or more independent booleans on one component means the variants should be separate components. Prefer an explicit variant component over `isCompact` plus `hasFooter` plus `showTitle`.
- Prefer `Pick<PageMetadataInterface, 'path' | 'title'>` over the full interface when a component only needs those fields — the navigation chains do this when taking sidecars, which keeps them usable with any sidecar without depending on the whole shape.

### 2.7 Primitives own their own context; pages never thread configuration

A page never passes site identity down. Site name, origin, description and theme color live once in `src/@generic/constant/site-*.constant.ts`, the locales in `src/i18n/constant`, and every primitive that needs them imports them itself.

- `ArticleSchema` and `SoftwareApplicationSchema` resolve their `url` through `buildLocaleUrl` and their publisher through `SITE_NAME` internally. `ArticleSchema` also resolves its `image` through `buildOgImageUrl`, the same helper `buildPageMetadata` uses for the Open Graph image. Callers pass a sidecar, not an origin.
- `buildPageMetadata` resolves canonical and hreflang through `buildAlternates` internally. Callers pass a sidecar, not a canonical URL.
- `TechniquePageHeader` builds its own `Home > Sudoku techniques > <title>` trail from the two hub sidecars. Callers pass the page's own sidecar, not a title and not a breadcrumb array.
- `SiteHeader` and `SiteFooter` resolve every destination through the target page’s sidecar. Neither takes props.

Never pass `siteName`, `origin`, `locale`, or a prebuilt canonical URL into a primitive. If a primitive needs a shared constant, it imports it; that is the only way one change to the brand constants reaches every surface.

### 2.8 JSON-LD only through `JsonLd`

Never hand-write `<script type="application/ld+json">`. `JsonLd` (`src/seo/component/json-ld.component.tsx`) serializes the payload and rewrites every opening angle bracket to its escaped JSON form, so no amount of schema text can terminate the script element.

If a page needs a `@type` no primitive covers, build the object at module scope in the page and render `<JsonLd data={schema} />` — the home page does this for its `WebSite` schema. If a second page needs the same `@type`, that is the signal to extract a primitive.

### 2.9 Static-export constraints

`output: 'export'` forbids `headers()`, `cookies()`, `searchParams`-driven branching, route handlers, middleware, and server actions. Everything rendered must be knowable at build time.

`sitemap.ts`, `robots.ts`, and `manifest.ts` compile to route handlers and each must export `export const dynamic = 'force-static';`. The build fails without it.

Interactive widgets are client islands mounted inside server primitives, gated on user intent rather than visibility — `TechniquePlayableBoard` ships a button and a flag, and pulls the engine through `next/dynamic(..., { ssr: false })` only when the reader asks for it. `"use client"` never appears on a page file or on a schema primitive.

### 2.10 Style conventions that apply to every file here

These are the root `AGENTS.md` rules, restated where they bite hardest on content pages:

- Props are declared inline as `interface Props` in the component file. Never `type Props`. A shared `*PropsInterface` is only for a shape several components genuinely share.
- Every file is `src/<module>/<kind>/<name>.<kind>.ts(x)` with one export named after the file, as the "Layout" section of the root `AGENTS.md` says.
- No explanatory code comments. Name things so the comment is unnecessary.
- Typographic apostrophes (`’`) in prose. `react/no-unescaped-entities` rejects a raw `'` in JSX text.
- Keep page files under 300 lines and JSX nesting at six levels or shallower. A page past either limit is usually one that should have split a section into a primitive, or one that is carrying copy that belongs in a sibling page.
- Extract ternaries and boolean chains to named variables before the JSX, and use spread syntax for optional props: `...(isPositiveNumber(value) && { value })`.

---

## 3. Concern → primitive reference

Check this table before writing a new component. Most concerns already have one.

| Concern                                  | Primitive or utility                                                           | Shape                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Page metadata object                     | `buildPageMetadata(pageMetadata)` — `src/seo/util/build-page-metadata.util.ts` | takes a `PageMetadataInterface`; returns title, description, alternates, Open Graph, Twitter, and date tags      |
| Canonical plus hreflang                  | `buildAlternates(metadata, locale)`, `buildLanguageAlternates(metadata)`       | called inside `buildPageMetadata`; call directly only outside a page                                             |
| Absolute URL for a path                  | `buildLocaleUrl(locale, path)`                                                 | the only way to build a site URL; never concatenate `SITE_ORIGIN` by hand                                        |
| Any JSON-LD payload                      | `JsonLd data=`                                                                 | escapes angle brackets; every schema primitive renders through it                                                |
| FAQ, schema and visible together         | `FaqPage heading= entries=`                                                    | emits `FAQPage` JSON-LD and an `<h2>` plus a `<details>` accordion from one list                                 |
| Visible how-to steps                     | `HowTo name= steps=`                                                           | renders an ordered list; `withSchema` adds the HowTo JSON-LD                                                     |
| Breadcrumbs, schema and visible together | `Breadcrumbs items=`                                                           | omit `path` on the last item; it renders as the current page                                                     |
| Breadcrumbs, schema only                 | `BreadcrumbListSchema items=`                                                  | used internally by `Breadcrumbs`                                                                                 |
| Page header                              | `PageHeader metadata= breadcrumbs=`                                            | breadcrumbs, the `<h1>` and the visible updated date; no Article schema                                          |
| First screen of a page                   | `PageHero` + children                                                          | header, short answer and board or summary; two columns on a wide screen, one on a phone                          |
| Technique page header                    | `TechniquePageHeader metadata= sources=`                                       | `PageHeader` with the fixed `Home > Sudoku techniques > <title>` trail and `ArticleSchema` with `citation`       |
| Source list                              | `Sources entries=`                                                             | the visible source links; pass the same list to the page header                                                  |
| Visible freshness date                   | `UpdatedDate updatedAt=`                                                       | rendered by `PageHeader`; a `<time dateTime>` line, last in a `PageHero`                                         |
| Article dates and byline schema          | `ArticleSchema metadata=`                                                      | rendered explicitly by article routes; takes the whole sidecar, never free-typed strings                         |
| Hub collection schema                    | `ItemListSchema metadata= items=`                                              | schema only; `CollectionPage` wrapping an `ItemList`, one entry per linked sidecar                               |
| Site-wide `WebSite` schema               | `WebSiteSchema metadata=`                                                      | schema only; the home page's `WebSite` JSON-LD, resolved from its own sidecar                                    |
| Technique and tier display names         | `buildTechniquePageNames(technique)`, `buildDifficultyPageTitle(difficulty)`   | sidecar titles derive from `TECHNIQUE_NAMES` / `DIFFICULTY_NAMES`, the one authority per name                    |
| App or feature list                      | `SoftwareApplicationSchema locale= path= name= description= features=`         | emits `SoftwareApplication` JSON-LD with `featureList` and a visible feature list                                |
| Worked technique example                 | `TechniqueWorkedExample board= technique=` + caption children                  | the only worked-example entry point; drives the static table and the live board from one board string            |
| Static example board                     | `TechniqueExampleBoard example=` + caption children                            | rendered by `TechniqueWorkedExample`; takes the built example view model                                         |
| Playable board embed                     | `TechniquePlayableBoard board= labels= narrations= script=` + children         | client island, intent-gated; wraps the static table                                                              |
| Live engine board                        | `TechniqueLiveBoard board= labels= narrations= script=`                        | mounted by the island through `next/dynamic`; owns `FieldEngine`                                                 |
| Live board labels                        | `buildFieldLabels` — `src/technique/util/build-field-labels.util.ts`           | `field-dom` ships no strings; every control label comes from here                                                |
| Technique page step sentences            | `buildTechniqueNarrations(i18n, example)`                                      | one localized sentence per walkthrough step, built on the server                                                 |
| Solver step narration                    | `renderTechniqueNarration`                                                     | English prose from the structured step payload, for the solver and the tier boards                               |
| Plain puzzle grid                        | `PuzzleBoard givens=` + caption children                                       | parses an 81-character string with `parsePuzzleGivens`; no candidates, no highlighting                           |
| “In short” summary box                   | `TechniqueSummary` + children                                                  | the labelled aside on pages with measured facts, inside or below `PageHero`; a technique page has its lead       |
| Prev / next technique                    | `TechniqueNavigation technique=`                                               | derives neighbours from `TECHNIQUE_LADDER`                                                                       |
| Prev / next difficulty                   | `DifficultyNavigation previous= next=`                                         | takes sidecars; order follows `DIFFICULTY_LADDER`; renders through `PageChain`                                   |
| Generic prev / next chain                | `PageChain ariaLabel= previousLabel= nextLabel= previous= next=`               | the shared chain shell behind `TechniqueNavigation` and `DifficultyNavigation`                                   |
| Link to a technique page                 | `TechniqueLink technique=`                                                     | resolves path, name and language of a `SolutionTechniqueEnum` page; an English-only page is marked as English    |
| Ordered links to several techniques      | `TechniqueLinkList techniques=`                                                | comma-and-"and" joined `TechniqueLink`s over computed technique order, e.g. `TECHNIQUE_LADDER`                   |
| Clue count for a tier                    | `getDifficultyClueCount(difficulty)`                                           | the number every difficulty and printable page quotes                                                            |
| Measured tier facts                      | `getTierTechniqueReport(difficulty)`, `TIER_TECHNIQUE_REPORTS`                 | reads committed generated reports; prose must read numbers from here, not repeat literals                        |
| Generated difficulty tables              | `TierLadderTable`, `TechniqueFrequencyTable` + caption children                | render `TIER_TECHNIQUE_REPORTS`; caption is `children`                                                           |
| Printable book picker                    | `PrintableBookBuilder difficulty= initialLayout=`                              | level, puzzles per page, download and page preview; without `difficulty` it offers all levels and the mixed book |
| Printable level row                      | `PrintableTierCard href= label= playHref=` + children                          | hub row with the level page, whose picker starts with that book, and the matching online page                    |
| Single printable file                    | `PrintableDownloadCard title= fileName=` + `<li>` children                     | the blank grid; the card adds the paper size                                                                     |
| Printable page counts                    | `countPrintableBookPages(layout)`                                              | derived from the booklet size, never written into copy by hand                                                   |
| Solver workbench                         | `SolverWorkbench`                                                              | the client island for the step-by-step solver page                                                               |
| Site chrome                              | `SiteHeader`, `SiteFooter`                                                     | rendered by the root layout; no props, links resolved through sidecars                                           |
| Brand constants                          | `src/@generic/constant/site-*.constant.ts`                                     | `SITE_NAME`, `SITE_ORIGIN`, `SITE_PLAY_URL`, `SITE_DESCRIPTION`, theme color; locales in `src/i18n/constant`     |
| Text of a node                           | `extractNodeText`                                                              | the plain text the schema primitives publish                                                                     |

---

## 4. Indexing, sitemap, and submission rules

These rules apply to `sitemap.ts`, `robots.ts`, `llms.txt`, and the IndexNow tooling. They come from a production incident on a sibling multi-domain site and are cheap to honour up front.

`docs/indexing.md` is the runbook that operates these rules: what the build publishes, why submission is a CLI script rather than an API route on a static export, the `INDEXNOW_KEY` setup and rotation, the search-console workflow, and what to monitor.

### 4.1 Submission URLs derive from the sitemap function, never from a content registry

Whatever submits URLs — an IndexNow call, an indexing script, a test, an admin tool — must obtain its URL list from the same function the `sitemap.ts` route uses to produce that sitemap. That function is `buildIndexablePages()` in `src/indexing/util/build-indexable-pages.util.ts`; `sitemap.ts`, the generated `llms.txt`, and `scripts/submit-indexnow.ts` all derive from it. Never rebuild a list by walking `PAGE_METADATA_REGISTRY` (or any content registry) in the submitting code.

Rebuilding looks equivalent and is not. Two enumerations drift the moment one gains a filter, a locale, or a conditional entry the other lacks, and the submitted set silently stops matching the crawlable set. On a multi-host build it is worse: registry-derived lists submit URLs that do not belong to the host being submitted for, which corrupts ownership signals in the search consoles.

The canonical flow is: resolve the target host or configuration, pass it to the sitemap helper, submit or assert exactly the URLs it returns.

Keep a regression check asserting that the submitted list is the sitemap-derived list and contains no URL outside the target host. Today that check is `bun run --cwd apps/landing-app submit:indexnow --dry-run`, which needs no key, prints the exact list that would be submitted, and fails on any URL outside the `SITE_ORIGIN` host; its output must diff clean against the `<loc>` entries of the built `sitemap.xml`.

### 4.2 Host- or locale-dependent metadata routes are `force-dynamic`, never time-`revalidate`

Any metadata route whose output depends on the request host or locale must opt out of cross-request reuse with `export const dynamic = 'force-dynamic'`. Never give such a route a time-based `revalidate`.

A time-based `revalidate` on a host-dependent `sitemap.ts` or `robots.ts` lets the platform serve one host’s cached output for another host. The observed symptom was every domain reporting an identical indexed page count after sitemap submission, which is exactly what a shared cache entry looks like. Identical counts alone are not proof — verify by comparing response bodies and hashes per host, not counts.

This landing package is single-host and fully static today, so both metadata routes correctly export `dynamic = 'force-static'`. The `[locale]` segment does not change that: locales are resolved at build time, and the one sitemap lists every locale's URLs. The rule matters the moment a locale segment, a white-label host, or a preview domain is introduced: the choice is `force-static` for genuinely host-independent output or `force-dynamic` for host-dependent output. Time-based revalidation is never the right answer for a metadata route.

### 4.3 Verification key files must be served as exact plaintext

If a submission protocol requires a key file at a fixed path, that path must return the exact key as plaintext on every production host, with no redirect and no HTML fallback. Locale routing, trailing-slash rules, and rewrite rules are the usual culprits — a redirect to a locale-prefixed path serves HTML and fails verification.

Here the IndexNow key file is written into `public/` by `scripts/generate-indexing-files.ts` before `next build`, so the export ships it as a real static file with no trailing newline. The key itself is never committed; it comes from the `INDEXNOW_KEY` environment variable, and a build without that variable simply omits the file and removes any stale one. Verify the byte-exact body over HTTP after every deploy and after any CDN, proxy or redirect change.

### 4.4 Submission is an accelerator, not a substitute

Submit every sitemap under its matching search-console property regardless of what any push protocol reports. Push submission speeds up discovery; it does not replace a clean sitemap, correct canonicals, or accurate `lastModified` values — which, in this package, come straight from each sidecar’s `updatedAt`.

Treat a rejected submission as a configuration question, not a retry loop: recheck the key file, the host, the key location, and whether every submitted URL belongs to that host before sending anything again.

---

## 5. Adding a new content page

1. Create `src/<module>/metadata/<page>.metadata.ts` with a `PageMetadataInterface` object: `path`, a short `title`, the `<h1>` text as `headline`, a keyword-first `metaTitle`, a `metaDescription` that reads as a sentence, `publishedAt`, `updatedAt`, `changeFrequency`, `priority`.
2. Create the screen `src/<module>/screen/<page>.screen.tsx`, and the route `src/app/(en)/<route>/page.ts` that exports `const metadata: Metadata = buildPageMetadata(<page>Metadata);` and the screen as its default export.
3. Register the sidecar in `src/indexing/constant/page-metadata-registry.constant.ts`, placed in the reading order of the site, not alphabetically.
4. Open with `PageHero`. It holds `PageHeader metadata= breadcrumbs=` (the trail, the `<h1>` and the visible updated date), a `page-hero__lead` of one or two short sentences that answers the query, and the board, picker or worked example that is the page's next step. The home route alone renders a plain `<h1>` through `resolvePageHeadline`.
5. Write the body copy inline in the screen. Reach for the concern → primitive table before writing any new component.
6. Add the extra schema the page earns: `ArticleSchema` explicitly on article routes, `SoftwareApplicationSchema` for product surfaces and `FaqPage` for questions. Use `HowTo` for visible procedures, and `withSchema` only where the page should publish HowTo JSON-LD. Feed each one an entry list or sidecar fields — never a duplicated string.
7. Link outward through neighbouring sidecars, and add the inbound link from at least one hub page so the new URL is reachable.
8. Add prev / next navigation if the page belongs to a chain.
9. Run the root validation sequence: `bun run format && bun run typecheck && bun run lint && bun run deadcode && bun run cpd`.
10. Confirm the new URL appears in the built `sitemap.xml`, and that the exported HTML contains the visible copy and the JSON-LD without JavaScript.

## 6. Generated guide data

`generate:rating-sample` writes both the fixed `rating-sample-puzzles.constant.ts` puzzles and their derived `tier-technique-reports.constant.ts` reports. Five tiers use in-band forge results; Hell samples evenly spaced corpus records. The guides read the committed reports from `TIER_TECHNIQUE_REPORTS`, so static builds do not rerun the logical solves. Run `check:tier-reports` to verify the reports still match the sample after changing solver or rating behavior. Regeneration changes published guide figures and printable booklets and must be reviewed as a data change.

## 7. Lighthouse budgets

After building the export, run `bun run --cwd apps/landing-app check:lighthouse`. Set `CHROME_PATH` to a local Chromium executable when Chrome is not installed; CI reuses Playwright's Chromium. LHCI serves `out/` itself and audits `/`, `/techniques/x-wing.html`, `/sudoku/hard.html`, and `/pt-br/sudoku/easy.html` once each with default mobile emulation. The `.html` suffix is required by its static server. Reports stay in the ignored `.lighthouseci/` directory, including HTML reports under `.lighthouseci/reports/`; CI uploads that directory as the `lighthouse-report` workflow artifact, also when a budget fails.

The initial mobile baseline scored 100 for SEO and accessibility with zero CLS on every page, so SEO and accessibility must remain 100, crawlability must pass, and CLS must stay at or below 0.1, and initial script transfer must stay at or below 170 KB (baseline 149–152 KB). Performance below 90, LCP above 2,500 ms, and TBT above 300 ms warn because shared-runner lab timings vary. Baseline performance ranged from 84 to 99, LCP from 1,605 to 2,394 ms, and TBT from 124 to 621 ms; X-Wing already exceeds the advisory performance and TBT thresholds. These eight assertions protect stable quality while exposing performance work without making noisy timings block changes.
