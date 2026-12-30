# Web Tests Package

Playwright E2E flows for the Expo web export of Suuudokuuu. Mirrors the mobile suite in
`e2e` in scenario coverage, selector strategy, and flow-design discipline, against the
real static build (`apps/game-app/dist`), not the Metro dev server.

## Commands

```bash
bunx --no-install turbo run export:web --filter=@suuudokuuu/game-app
bun run turbo run build --filter=@suuudokuuu/landing-app
bun run --cwd tests/web-tests playwright install chromium
bun run --cwd tests/web-tests test:e2e
bun run --cwd tests/web-tests typecheck
bun run lint
```

`test:e2e` starts `serve --single` over `apps/game-app/dist` on port 4173 and a plain `serve` over
`apps/landing-app/out` on port 4174, and reuses already running servers outside CI.
`playwright.config.ts` fails fast with an actionable message if `apps/game-app/dist/index.html` or
`apps/landing-app/out/index.html` is missing; run both builds above first.

## Robustness Rules

1. Wait for the destination screen's strongest identity once via a helper's own
   `expect(...).toBeVisible()`. Do not stack redundant assertions on top of the same wait.
2. No blanket `waitForTimeout` calls. Timed waits belong only where wall-clock time passing is the
   behavior under test, not a workaround for flakiness: the pause/resume timer comparisons in
   `06.resume-game.spec.ts` and the hidden page in `09.infinity-difficulty.spec.ts`.
3. Use exact `data-testid` selectors (via `page.getByTestId`) for stable controls. Use text only
   for user-visible copy that is itself the behavior under test.
4. Keep specs pinned to English (`locale: 'en-US'` in `playwright.config.ts`). The exceptions are
   `10.localized-quit-game.spec.ts`, which sets `test.use({ locale: 'uk-UA' })` because the translated
   app language _is_ the behavior under test (see the `Alert` note under Known App Issues), and the
   Ukrainian naked pair block in `09.hint-flow.spec.ts`, which reproduces the reported uk hint on a
   375x667 viewport through `/import?puzzle=` and asserts every page's full text can be read. Do not
   copy this override into other specs.
5. Prefer positive-state flow control: perform the action, then assert the destination.
6. Helpers in `src/<module>/util` mirror the mobile suite's shared steps one-to-one and keep a single responsibility.
   Do not add thin wrappers that only rename another helper.
7. Do not change app behavior solely to satisfy these tests. If a control lacks a `data-testid` on
   web, report it back instead of hacking around it with positional or CSS selectors.
8. `expo-router`'s tab navigator and `react-native-unistyles`' `Hide`/`Display` responsive
   components keep multiple copies of a screen or a metrics row mounted at once (one hidden via
   `display: none`, shown/hidden by breakpoint or by tab). Plain `getByText`/`getByTestId` can
   match the hidden copy and either strict-mode-violate or click a non-interactive element. Scope
   text assertions to the current screen's root testid (`page.getByTestId(ScreenSelectors.Root).getByText(...)`),
   and use `getVisibleByTestId` from `src/browser/util/get-visible-by-test-id.util.ts` for controls (such as
   `HeaderBackButtonSelectorsEnum.Root`) that are duplicated across responsive/tab states.

## Selector Rules

1. Import selector enums from `@suuudokuuu/game-app/selectors` (it exports only enums of test ids)
   and website constants from `@suuudokuuu/landing-app/site`. Never import a file inside an app.
   `react-native-web` renders `testID` as `data-testid`, which is Playwright's default
   `testIdAttribute`.
2. Board cell and value-button test ids are a coordinate/value string convention, not enum
   members: use `getCellTestId(y, x)` and `getValueButtonTestId(value)` from `src/game/util`
   instead of hand-building the string.
3. Deep-link fixtures live in `src/share/constant/shared-links.constant.ts` and reuse the
   exact encoded payloads from the mobile e2e tests so both suites exercise the same decode path.

## Fixture Notes

- `SharedLinksConstant.winningChallenge`: exactly one empty cell at `y=6, x=0`; entering value `2`
  wins immediately.
- `SharedLinksConstant.losingChallenge`: cell `y=0, x=4`'s correct value is not `4`; entering `4`
  three times registers three mistakes and loses the challenge.
- `SharedLinksConstant.infinityPuzzle`: a `Puzzle`-kind share of a real Infinity-corpus puzzle (21
  clues) with the encoder's metadata trailer carrying an explicit `Infinity` difficulty (wire code
  `6`) and its curated SE rating (`11.9`, non-ceiling), so it decodes as Infinity instead of
  colliding with Nightmare's blank-count inference. Generated with `GameStateSerializer.encodeState`
  against `pickInfinityPuzzle`'s output. Regenerate it whenever the Infinity corpus or the metadata
  trailer format changes: decode the current constant with `GameStateSerializer.decodeState`, then
  re-encode the same field through `gameStateToString` with `difficulty: DifficultyEnum.Infinity`,
  `rating: 11.9`, and `SharedPayloadKindEnum.Puzzle`, and keep
  `e2e/tests/14.infinity-difficulty-run.e2e.ts` in sync with the new string.
- `SharedLinksConstant.ratedWinningChallenge`: the same one-empty-cell win as
  `SharedLinksConstant.winningChallenge` (cell `y=6, x=0`, value `2`), re-encoded with a real
  `rating`/`isRatingCeiling`/`difficulty` trailer instead of the legacy fixture's unknown rating, so
  completing it produces a genuinely rated Newbie completed game. Regenerate by decoding
  `SharedLinksConstant.winningChallenge` with `GameStateSerializer.decodeState`, rating its
  `field` with `ratePuzzle` from `@suuudokuuu/rating`, then re-encoding the same decoded payload
  through `GameStateSerializer.encodeState` with `rating: Math.round(rated.rating * 10)`,
  `isRatingCeiling: rated.isCeiling`, and `difficulty: 0` (Newbie's wire code). Run the snippet from
  inside `apps/game-app` so the workspace `@suuudokuuu/encoder`/`@suuudokuuu/rating` packages
  resolve, and delete the scratch script afterward instead of committing it.
- `SharedLinksConstant.ratedLosingChallenge`: the same three-mistake loss as
  `SharedLinksConstant.losingChallenge` (cell `y=0, x=4`'s correct value is not `4`), re-encoded
  with the same real rating trailer as `SharedLinksConstant.ratedWinningChallenge` (regenerate the
  same way, decoding `SharedLinksConstant.losingChallenge` instead).

- `SharedLinksConstant.pointingPairHintPuzzle`: a `Puzzle`-kind share (Medium, rating `2.6`) of a
  unique 45-clue position whose first hint must chain a pointing pair on `4` into the hidden single
  `4` at `y=2, x=1` (four slides); the next hint is a hidden single `8` (two slides).
  `09.hint-flow.spec.ts` depends on it. Regenerate with `GameStateSerializer.encodeState` over the
  same field string with `SharedPayloadKindEnum.Puzzle`, `difficulty: 2` and the `ratePuzzle` rating.

- `SharedLinksConstant.revealHintPuzzle`: a `Puzzle`-kind share of the 21-clue Inkala puzzle that
  carries a Medium difficulty trailer (rating `8.5`, ceiling) so the hint button stays visible.
  No logical chain reaches a placement, so the first hint is the "Reveal" of `9` at
  `y=7, x=6`, the blank cell with the fewest candidates. `09.hint-flow.spec.ts` depends on it.

- `SharedLinksConstant.hardcoreHintPuzzle`: a Hardcore (`maxMistakes: 0`) `Puzzle`-kind share
  (`difficulty: 2`, rating `0`) of the player-reported board
  `001004800302000045540003090800040300000905410400006002030008600050370000100460000`. Its first hint is
  a lone Pointing Pair ruling out `5` at `y=6, x=7`; the second is a lone ALS-XZ ruling out `2` at
  `y=8, x=6`. Generated with `GameStateSerializer.encodeState` with these fields and empty candidates and
  timeline. `09.hint-flow.spec.ts` applies the first and walks the second.
- `SharedLinksConstant.aicDetourHintPuzzle`: a Hardcore (`maxMistakes: 0`) `Puzzle`-kind share (rating
  `8.0`) of the 24-clue board from the AIC hint report. The first six hints are lone eliminations
  (starting with a Pointing Pair), so the seventh hits the six-in-a-row elimination cap and reveals `1` at
  `y=5, x=1`; the hint after it is a Hidden Single. `09.hint-flow.spec.ts` applies them. Regenerate with
  `GameStateSerializer.encodeState` with this field string, `maxMistakes: 0`, `difficulty: 2`,
  `rating: 80` and `isRatingCeiling: false`.
- `SharedLinksConstant.eliminationHintPuzzle`: a Medium `Puzzle`-kind share of the budget-exhausted
  `longChainBoard` in field-core. After five continued deductions (the last two are ALS-XZ), Nishio rules
  out `6` at `y=1, x=6` through an empty cell, whose last page states that refutation. That is the sixth
  elimination hint in a row, so the seventh hint is a reveal of `1` at `y=0, x=1` (the six-in-a-row
  elimination cap), and the twelfth chains a Nishio branch (`r5c6=9` refuted by an empty cell at `r9c3`)
  into the Naked Single `1` at `y=4, x=5` on 9 pages, its 19-link branch revealed four links per page; `09.hint-flow.spec.ts` walks it to prove the
  witness overlay draws branch and outcome slides without changing the board until Apply.
- `09.hint-flow.spec.ts` presses Show answer on the first walkthrough page of the Nishio elimination card
  on `SharedLinksConstant.eliminationHintPuzzle` after five eliminations are continued, because gating
  it to the last slide left the player stuck with a hidden numpad.

- Every hint opens at level one (technique and region). `09.hint-flow.spec.ts` taps `HintPanelSelectorsEnum.NextButton` twice to reach the walkthrough before using Next, Back, or Apply; the Reveal hint has no levels and opens on the walkthrough.

- `15.daily-challenge.spec.ts` needs no fixture. It pins the clock with `page.clock.setFixedTime` and
  solves the deterministic board that `forgeDailyPuzzle(dateString)` from `@suuudokuuu/puzzle-forge` (a
  dev dependency of this package) forges for that date, the same call the app makes, so the run is a real
  daily win that records a daily result.

## Known Platform Notes

- Escape does not deselect the active cell on web. It closes an open hint, and otherwise does what the
  board's Home button does: an ordinary run is kept and Home offers Continue, a challenge run asks first.
  `07.keyboard-controls.spec.ts` asserts this.
- The settings option sheets and the rating explainer are `transparentModal` routes on web, drawn
  by `sheet-frame.component.web.tsx` as a backdrop and a bottom panel, so they are normal DOM overlays
  reachable with `page.getByTestId` / `page.getByText`.
- `06.resume-game.spec.ts` reloads the page and re-visits `/play` to prove the in-session pause/resume
  timer behavior, then asserts the persisted game survives the reload via `HomeScreenSelectorsEnum.ResumeButton`.
  This passed reliably in this harness (wa-sqlite/OPFS persistence survives a full page reload), so
  the full scenario is kept. If it proves flaky elsewhere, trim to the in-session pause/resume
  assertions only and update this note.
- Keyboard navigation (`07.keyboard-controls.spec.ts`) must not click any element before the first
  arrow-key press. `page.getByTestId(GameScreenSelectorsEnum.Root).click()` clicks at the center of that
  element's bounding box, which lands on whatever board cell happens to sit there and pre-selects
  it — silently invalidating the "first press starts from Field[0][0]" assumption the keyboard hook
  relies on. Dispatch `page.keyboard.press(...)` directly against the page; the hook's `window`
  keydown listener receives it without any prior click.
- The landing specs (`specs/landing/*.spec.ts`, `landing-chromium` project) run
  against `apps/landing-app/out` on a second `serve` instance and a second `webServer`/`project`
  pair in `playwright.config.ts`, not the app export. `TechniqueLiveBoard` constructs its
  `FieldEngine` with `showAutoCandidates: true`. In that mode `field-dom`'s `getFieldCellCandidates`
  recomputes each cell's candidates from row/column/box occupancy and then subtracts the engine's
  `eliminatedCandidates`, which `FieldEngine.removeCandidate` now records whenever auto candidates
  are enabled. Applying an elimination-only step script (`engine.applyStepScript()`) therefore
  removes the struck value from the rendered candidate grid, not just from the walkthrough overlay
  (`data-pattern`, `data-eliminated`, the narration and step controls). Assert both: the overlay
  clearing and the candidate's `data-present` attribute flipping to `false`, when a spec applies an
  elimination-only technique's step script.

- `pushStackRoute` is the web stand-in for a native deep link arriving while a run is live.
  Browser navigation cannot reproduce it: `page.goto` reloads the app, and an unknown `popstate` entry makes
  expo-router reset the whole stack instead of pushing. The helper therefore finds the stack
  navigation through the React fiber of the given element and pushes the route onto it. For a shared challenge that is
  `GameScreenSelectorsEnum.Root` and `shared/[url]`, which is the same stack shape a native deep link produces. `14.challenge-over-live-game.spec.ts` depends on it.

## Browser Projects

`chromium` and `mobile-chromium` run the whole suite. `mobile-webkit` (iPhone 14) is scoped via
`testMatch` to `10.localized-quit-game.spec.ts`, `11.backdrop-recomposite.spec.ts` and
`27.chat-widget.spec.ts` only, so the suite gains real WebKit coverage of the browser those bugs
happen on without adopting the whole suite's WebKit gaps. Two existing specs fail on WebKit for
reasons unrelated to the code under test, and must be resolved before the project can be widened:

- `06.resume-game.spec.ts` — `HomeScreenSelectorsEnum.ResumeButton` never appears after `page.reload()`.
  wa-sqlite/OPFS persistence does not survive a reload in Playwright's WebKit, unlike Chromium.
- `08.challenge-hud-layout.spec.ts` — the rival-race HUD's `x` is `0` on the iPhone 14 viewport, so
  the "HUD sits right of the board" geometry assertion does not hold at that breakpoint.

## Winner Screen Budget

The winner screen shows the saved result, so it waits until the finished game is stored. The solving test in `15.daily-challenge.spec.ts` keeps that wait short: too many queries, move classification or timers after the last digit once took seconds (#629). It counts work instead of timing it, so a busy runner does not change the result:

- **Database trips**: the app sends 40 messages to its SQLite worker, one after another, or 42 when the board stops its clock before the run is cleared. More than 42 fails the test. Raise the limit only together with a deliberate change to the queries. How long one query runs is not measured.
- **Executed code**: how often each block of app code runs, from V8 precise coverage. A win runs about 1.6 million blocks on desktop and phone, and the limit is 2.5 million. Counting starts before the page loads, because V8 counts loops only in code compiled after that. Long work inside one built-in call, such as a huge `JSON.stringify`, is not counted.
- **Timer waits**: the page clock is paused before the last digit, so a wait on a timer, an animation frame or the clock never ends and the winner screen does not appear.

Let the database go idle, with no query unanswered, before the last digit and again before reading the count: on a slow machine it is still busy with earlier work. Never assert elapsed time in this suite.

## Catalogue Specs

`specs/catalogue` compares the design catalogue with the pictures in `specs/catalogue/reference`: every section in light and dark, left-to-right and right-to-left. It has its own config, because the catalogue is not part of the shipped export; `36.catalogue-not-shipped.spec.ts` proves that.

```bash
bun run --cwd tests/web-tests test:catalogue
```

The test server exports the app with the catalogue into `apps/game-app/dist-catalogue` first. After an intended change of a component, add `--update-snapshots` and review the new pictures in the PR.

## Landing Specs

`specs/landing/**` is the whole `landing-chromium` scope: the static Next.js export in
`apps/landing-app/out`, served on port 4174. The app projects exclude it with `testIgnore:
/landing\//u`, so an app spec never hits the landing server and a landing spec never hits the app
export. Number landing specs from `01` inside that folder; they are a separate ladder from the app
specs at `specs/`.

| Spec                              | What it pins                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01.technique-embed.spec.ts`      | The intent-gated playable island: static table stays in the DOM, the engine chunk only loads on click, the step script walks and applies, chain witnesses draw and retract their links, and the board keeps its width on phone, tablet and desktop.                                                                                                                                      |
| `02.crawlability.spec.ts`         | Zero-JS contracts: static worked example and candidate grid, guide measured-data tables, one `<h1>`/canonical/exported `og:image` per sampled family, and the `Article.headline === <h1>` invariant (absent on home, which ships `WebSite` + `SoftwareApplication`).                                                                                                                     |
| `03.indexing-consistency.spec.ts` | One URL enumeration: every `sitemap.xml` `<loc>` is unique, same-origin and served with 200; `robots.txt` advertises the sitemap; `llms.txt` lists exactly the sitemap set.                                                                                                                                                                                                              |
| `04.comfort-text-size.spec.ts`    | The comfort scale: three steps in the header, `aria-pressed`, root font size and board cell growth, `localStorage` persistence across a reload, and the pre-paint inline script in raw HTML.                                                                                                                                                                                             |
| `05.navigation-chains.spec.ts`    | Header and footer links resolve, the technique prev/next chain navigates both ways, breadcrumbs mark the current page, and the hub's visible list equals its `ItemList` structured data (35 technique pages).                                                                                                                                                                            |
| `06.solver-flow.spec.ts`          | The solver island: static shell in raw HTML, a sample puzzle narrates into technique-linked steps with a live replay board, a pasted puzzle steps from move 1 to the last move with its SE rating, a share link imports its grid, the whole puzzle entry stays disabled until the page is hydrated, empty grid reports multiple solutions, a repeated given is named, no console errors. |
| `07.printables.spec.ts`           | The printable hub lists seven tiers plus the extras, and every `.pdf` link answers 200 with the `%PDF-` magic bytes.                                                                                                                                                                                                                                                                     |
| `08.faq-rendering.spec.ts`        | A `FaqPage` renders one `<details>` per entry and the visible summaries are exactly the `FAQPage` schema questions, in order.                                                                                                                                                                                                                                                            |
| `09.not-found.spec.ts`            | An unknown path answers 404 with the landing 404 document and its site chrome.                                                                                                                                                                                                                                                                                                           |
| `11.difficulty-board.spec.ts`     | A tier lander serves its board as static HTML with a tier deep link, then plays it in place on intent and forges a new tier puzzle.                                                                                                                                                                                                                                                      |

Rules specific to this scope:

1. Use the `request` fixture for anything provable from the exported bytes (markup, structured data,
   sitemap, PDFs). Reach for `page` only where hydration or interaction is the behavior under test.
   Half of this scope is a view-source contract, and `page` would hide a regression that only shows
   up before JavaScript runs.
2. Import landing constants from the source of truth, the entry file `@suuudokuuu/landing-app/site`,
   the way `01.technique-embed.spec.ts` imports `SITE_PLAY_URL`. The landing package ships no
   `data-testid` attributes; its stable handles are semantic roles, `aria-label`s and the `class`
   names in `src/app/global.css`, which is why these specs use CSS/role selectors rather than
   `getByTestId`. That is a deliberate exception to Robustness Rule 3, not a shortcut.
3. Never assert a number that `bun run --cwd apps/landing-app generate:rating-sample` can move.
   Clue counts, SE ranges and technique frequencies are regenerable data: assert that a numeric cell
   renders and that the row count matches the tier count, not the value. Counts that come from
   source enumerations (35 technique pages, 7 difficulty tiers) are fair to pin literally.
4. `readJsonLdSchema` (`src/website/util/read-json-ld-schema.util.ts`) locates a schema block by its serialized
   `{"@context":…,"@type":…}` prefix and returns `null` when the page does not publish it, so a spec
   can assert both presence and absence. Assert against it with `toMatchObject` rather than reading
   properties off the parsed value: the parsed payload is `unknown`, and `toMatchObject` keeps the
   spec free of type assertions and index access.
5. `llms.txt` is written into `apps/landing-app/public` by `scripts/generate-indexing-files.ts`,
   which the package's own `build` script runs before `next build`. Both the local build and the CI
   `bun run turbo run build --filter=@suuudokuuu/landing-app` step therefore always produce it, so
   `03.indexing-consistency.spec.ts` asserts it unconditionally. The IndexNow key file is the
   opposite case — it only exists when `INDEXNOW_KEY` is set, so nothing here asserts it.

## Backdrop Recomposite Spec

`11.backdrop-recomposite.spec.ts` pins the _mechanism_ of an unverified iOS Safari mitigation, not a
user-visible symptom. The reported "black screen after returning to Safari" could not be reproduced in
any headless engine (see the note below), so there is no symptom to assert. Instead the spec installs a
`MutationObserver` on every element whose computed `backdrop-filter` is not `none`, drives
`visibilitychange` and `pageshow`/`persisted`, and asserts the computed `backdrop-filter` collapsed to
`none` and then came back across frames — proving `useBackdropRecomposite` actually ran. Assert the
computed value, never the inline one: whether the filter reaches the element inline or through a
generated class is a styling detail that changes with the chrome implementation. Both tests run on
Home, so it fails if the hook is unwired from `CollapsibleChromePage` or `FloatingTabBar`. `ChromeScrollPage`
wires the same hook but no spec here drives a result screen through a visibility change. Do not rewrite it to assert pixels; headless
WebKit never reproduces the compositor fault this guards against.

## Known Landing Issues Affecting This Suite

- **The 404 document carries two conflicting `robots` meta tags.** `apps/landing-app/out/404.html`
  and `_not-found.html` emit both `<meta name="robots" content="noindex"/>` (Next's own not-found
  metadata) and `<meta name="robots" content="index, follow"/>` (from `buildRootMetadata`, which the
  root layout applies to every document). Crawlers resolve conflicting directives to the most
  restrictive one, so the page is still de-indexed and the behavior is correct today;
  `09.not-found.spec.ts` asserts the `noindex` tag rather than the absence of the other. Fixing it
  means scoping the root `robots` metadata so the not-found route can override it.
- **The home canonical and the home sitemap entry differ by a trailing slash.**
  `sitemap.ts` publishes `https://www.suuudokuuu.com/` (`buildLocaleUrl` concatenates the `/` path)
  while the rendered `<link rel="canonical">` is `https://www.suuudokuuu.com`, because Next resolves
  canonical URLs against `metadataBase` and normalizes the empty path away. The two are the same URL
  per RFC 3986 and Google treats them identically, so `02.crawlability.spec.ts` asserts the canonical
  shares the site origin rather than pinning an exact string.

## Known App Issues Affecting This Suite

- **The web `Alert` wrapper matched button labels against hardcoded English.**
  `apps/game-app/src/@generic/util/alert.util.web.ts` selected its confirm/cancel handlers with
  `button.text === 'OK'` / `button.text === 'Cancel'`, but every call site builds those labels with the
  Lingui `t` macro. In the six locales that translate "OK" (`ar`, `bn`, `hi`, `uk`, `ur`, `zh`) the
  lookup returned `undefined`, so accepting the browser `confirm()` ran no handler at all and quitting a
  game silently did nothing. The wrapper now selects by `AlertButton.style` (`'cancel'` versus the first
  non-cancel button), which is locale-independent. Because this suite pins `locale: 'en-US'`, the whole
  suite stayed green while the bug shipped — that is exactly why `10.localized-quit-game.spec.ts`
  overrides the locale.
