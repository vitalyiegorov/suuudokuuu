# AGENTS.md

Suuudokuuu is a source-available Sudoku game built with React Native and Expo. This monorepo has three apps, fifteen core packages and one shared test harness: `game-app` for the game UI and the platform/runtime edge, `ui` for shared React Native components and hooks, `theme` for the theme contract, design tokens and colour helpers, `progress` for the persisted SQL schema, migrations, repositories, reactivity keys, and the player-progress domain services (current run, finishing a run into history and stats, backup), `landing-app` for the static Next.js content and SEO site, `generator` for Sudoku generation, gameplay state, navigation, and scoring, `solver-core` for the shared solver contract, grid utilities, and conformance helpers, `solver-dlx` for the Dancing Links exact-cover solver, `solver-bitmask` for the typed-array bitmask solver, `techniques` for solving-technique detection and the logical-solve driver, `rating` for Sudoku Explainer difficulty rating, `puzzle-forge` for technique-aware puzzle sourcing per difficulty tier, `field-core` for the headless interactive field engine and technique step-script player, `field-dom` for the React DOM board renderer, `encoder` for compact shareable game-state encoding, `hell-corpus` for the bundled, verified Hell-difficulty and Infinity puzzle corpora, `grid-vision` for on-device recognition of a sudoku grid and its digits from an image, and `mcp-app` for the public MCP Apps endpoint and playable Sudoku widget. `lint` holds the vendored architecture lint plugin. `packages/test-kit` holds the in-memory SQLite test harness and the coverage threshold check.

Persistence is Effect v4 services over SQLite (op-sqlite on native, wa-sqlite on web) with `@effect/atom-react` atoms for reads.

## Canonical Agent Surfaces

- `AGENTS.md` is the canonical instruction file for Codex and other agents.
- `CLAUDE.md` is a symlink to `AGENTS.md` at the root and in every package scope.
- Package-level `AGENTS.md` files override and refine this root file for their own directories.
- Project skills live in `.agents/skills`. Claude-visible skills in `.claude/skills` must be symlinks to the matching `.agents/skills/<skill>` directory.
- Only the repo's own skills are committed. Third-party skills are pinned in `skills-lock.json` and restored locally with `bunx skills install`; their installed copies are git-ignored. Add one with `bunx skills add <source>` and commit only the lock change.
- Keep instruction text provider-neutral. Put tool-specific behavior in skills or local/global agent config, not in package docs.

## Commands

```bash
bun install

bun run build
bun run build:force

bun run format
bun run format:check
bun run typecheck
bun run lint
bun run lint:fix
bun run deadcode
bun run cpd
bun run test

bun run deps:check
bun run deps:dedupe
```

Council rounds come first: while a code or UI/UX council iterates, nobody runs lint, type checks, tests or proof builds, and only what visibly doesn't work gets fixed on the way. When the final judge ships, or when the work needs no council and is complete, run this validation sequence once from the root, before the push:

```bash
bun run format && bun run typecheck && bun run lint
```

Also run the unit tests you added or changed. CI runs the builds, the E2E tests and every whole suite, so don't run those locally first. Run one only to reproduce a CI failure, or for what CI doesn't cover (`test:catalogue`).

The `pre-commit` hook only formats and lints the staged files. The `pre-push` hook rejects direct pushes to `main` and version tags, runs `bun run typecheck`, `bun run deadcode` and `bun run cpd`, then uploads Git LFS objects.

Tooling: Bun 1.5 (`packageManager` and `engines.bun`) installs, runs scripts, tests, lints, type-checks and formats; Node 26 (`.nvmrc`) still runs Expo, Metro, Next.js and the script entrypoints invoked with `node`. Every dependency is pinned exactly except Expo-managed packages, which keep the range `expo install` writes, and `bunfig.toml` delays new releases by one day. `bun run lint` goes through Turborepo, so an unchanged second run comes from the cache, and runs two passes: `bun lint --type-aware` over the whole repo from `.oxlintrc.json`, then `bun run lint:effect`, which type-checks every `tsconfig.json` with `effect-tsgo tsrs --noEmit` and reports the `@effect/tsgo` rules listed in `tsconfig.effect-rules.json`. There is no ESLint or Oxlint package. React and React Compiler rules run natively (write Reanimated shared values with `.set()` so the compiler rules understand them), and rules without a native port run as JS plugins (ESLint plugins, plus local rules in `eslint-rules/`). Type-aware rules cover `.ts`, `.tsx`, `.mts`, and `.cts` files. `void` does not bypass promise rejection checks, and unused suppressions are errors. `bun run format` runs `bun fmt` from `.oxfmtrc.json`, the standard's settings, which also sort `package.json` files. `bun run typecheck` type-checks with `bun check`. Workspace packages have no build: `exports` points at `src`, and Metro, Next.js, esbuild and Bun compile it. Rules that are off are recorded in `docs/lint-rejected-rules.md`. The `typescript` package name resolves to `@typescript/typescript6` so tools that load the compiler JS API keep working.

Node script entrypoints under `apps/*/scripts`, `packages/*/scripts` and `tests/app-tests/scripts` are runtime edges. Their lint override permits Node globals and CLI logging, sequential IO, experimental APIs supported by the minimum Node version, and larger orchestration functions. App-source Hermes checks remain unchanged. The nested script `package.json` files only select ESM, so `n/no-extraneous-import` cannot see the owning workspace dependencies there; Knip remains the dependency check.

## Structure

```text
apps/
├── game-app/           # Expo 58, React Native 0.88, React 19.3 game UI, SQL platform layers, app runtime, boot gate
├── landing-app/        # Static Next.js App Router content and SEO site for www.suuudokuuu.com
└── mcp-app/            # Stateless MCP Apps server and Sudoku widget
packages/
├── ui/                 # Shared React Native components and hooks
├── theme/              # Theme contract, design tokens and colour helpers, without React Native
├── progress/           # Effect v4 persisted schemas, SQL migrations, repositories, reactivity keys, domain services, backup
├── generator/          # Pure TypeScript Sudoku generation, gameplay state, navigation, and scoring
├── solver-core/        # Shared solver contract, grid constants, and conformance-test helpers
├── solver-dlx/         # Dancing Links (DLX) exact-cover Sudoku solver
├── solver-bitmask/     # Typed-array bitmask MRV Sudoku solver
├── techniques/         # Pure TypeScript solving-technique detection and logical-solve driver
├── rating/             # Sudoku Explainer style difficulty rating engine
├── puzzle-forge/       # Technique-aware puzzle sourcing: difficulty bands and rejection sampling
├── field-core/         # Headless sudoku field engine and technique step-script player
├── field-dom/          # React DOM board, number pad, and step-player components with plain CSS
├── encoder/            # Binary/LZ encoding for puzzle sharing and replay
├── hell-corpus/        # Bundled, verified Hell (forcing-chain) and Infinity puzzle corpora
├── grid-vision/        # Pure TypeScript sudoku photo and screenshot recognition with a bundled int8 digit classifier
├── test-kit/           # makeTestSqlLayer() in-memory SQLite harness and coverage threshold check
└── lint/               # Vendored architecture lint plugin of the fleet standard, copied unchanged
e2e/                    # iOS and Android E2E suite: tester-army e2e on simlock devices, a standalone npm project
tests/
├── app-tests/          # Store-screenshot and app-preview capture, and the e2e suite's database fixtures
└── web-tests/          # Playwright web E2E specs
```

## Package Instructions

- Read `apps/game-app/AGENTS.md` before changing Expo Router routes, React Native UI, the app runtime, atoms, persistence wiring, themes, Lingui text, deep links, sharing, or app assets.
- Read `packages/theme/AGENTS.md` before changing the theme contract, design tokens, or the contrast limits of custom themes, and `packages/ui/AGENTS.md` before changing shared components or hooks.
- Read the `## Effect` section below and load the `effect` skill before changing `packages/progress`, `packages/test-kit`, or any service, repository, layer, atom, or SQL migration.
- Read `packages/solver-core/AGENTS.md` before changing the solver contract, the shared grid constants, the seeded random generator, or the conformance checks, and the `AGENTS.md` of `packages/solver-bitmask` or `packages/solver-dlx` before changing that solver.
- Read `packages/generator/AGENTS.md` before changing Sudoku generation, validation, navigation, difficulty config, or puzzle interfaces.
- Read `packages/techniques/AGENTS.md` before changing solving techniques, candidate context, strategy ordering, or move classification.
- Read `packages/rating/AGENTS.md` before changing the SE value table, the cheapest-first technique order, ceiling reporting, or the `ratePuzzle` API.
- Read `packages/field-core/AGENTS.md` before changing the headless field engine: snapshots, subscriptions, engine events, candidates and input modes, undo/redo, engine serialization, or the StepScript model, mapper, and player.
- Read `packages/field-dom/AGENTS.md` before changing the React DOM board: component APIs, label contracts, the narration renderer, cell state data attributes, keyboard handling, or `src/game/style/field-dom.css` and its `--field-*` custom properties.
- Read `packages/encoder/AGENTS.md` before changing binary formats, solution-step encoding, URL serialization, compression, or decode error behavior.
- Read `packages/puzzle-forge/AGENTS.md` before changing what a difficulty tier means: the per-tier technique bands, blank-cell targets, the attempt budget, or how the app asks for a new board.
- Read `packages/hell-corpus/AGENTS.md` before changing the bundled Hell and Infinity puzzles, their build scripts, or the packed record format.
- Read `packages/grid-vision/AGENTS.md` before changing grid detection, glyph extraction, the digit classifier or its training script, or the recognition fixtures.
- Read `packages/lint/AGENTS.md` before changing the layout rules or `settings.architecture` in `.oxlintrc.json`. Type-check it with `bun run typecheck --filter=@suuudokuuu/lint`.
- Read `apps/mcp-app/AGENTS.md` before changing the MCP endpoint, tool schemas, or playable widget.
- Read `apps/landing-app/AGENTS.md` before changing the landing site: App Router routes, page metadata sidecars, the metadata registry, JSON-LD schema components, `sitemap.ts`, `robots.ts`, `manifest.ts`, or landing copy.
- Read the `@rnw-community/react-native-screen-chrome` and `@rnw-community/react-native-collapsible-header` readmes before changing screen chrome: the app consumes those published primitives and owns only the thin page wrappers in `apps/game-app/src/chrome/component`.
- Read `.agents/skills/store-media/SKILL.md` before changing store listing metadata, store screenshots, release-notes generation, or `apps/game-app/fastlane`. It also records the App Store rules that publishing depends on, including the requirement that `apps/game-app/package.json` stay ahead of the version already released on the App Store; a lower version produces a listing that can never be submitted and cannot be deleted. Store images under `apps/game-app/fastlane` are Git LFS objects: install git-lfs and run `git lfs pull` before working with them.
- Read `e2e/AGENTS.md` before changing the iOS e2e suite or its CI wiring.
- Read `tests/app-tests/AGENTS.md` before changing the capture flows, test IDs, or the e2e suite's database fixtures.
- Read `tests/app-tests/docs/store-screenshot-capture.md` before changing store-screenshot capture, the seed fixture, the compose pipeline, or before capturing any store screenshots. It is the canonical capture reference: seeded-state fast path, per-platform commands, verification checklist, and the hazards that already burned one release cycle.
- Read `tests/web-tests/AGENTS.md` before changing Playwright web flows, web selectors, or web E2E CI assumptions.

## Engineering Rules

1. Do not use `any`. Model unknown data as `unknown`, validate it, then narrow it.
2. Do not add type assertions such as `as Type`, `@ts-ignore`, or `@ts-expect-error`. `as const` is allowed as a const assertion.
3. Do not add explanatory code comments. Prefer clearer names and smaller functions. Existing legacy comments are not a pattern to extend.
4. Never add `oxlint-disable` comments without explicit approval unless the exact rule is listed in this file's approved disable section.
5. Use one `const` declaration per variable. Do not create a derived `const` that is used once when inlining it is equally readable, such as `const queryDependencies = [...]` passed straight into one call. Keep a named local when it is needed for hook ordering, type narrowing, repeated use, JSX prop extraction, or genuinely clearer non-trivial logic.
6. Use `emptyFn` from `@rnw-community/shared` for no-op callbacks.
7. Do not use IIFEs. Use `.catch(handleError)` or `.then(onSuccess, onError)` for async fire-and-forget work.
8. Use `getErrorMessage(error)` from `@rnw-community/shared` instead of manual `Error` checks.
9. Use full, descriptive names. Avoid abbreviations such as `cfg`, `idx`, `acc`, `tx`, or `val`.
10. Extract ternaries, boolean chains, and other complex JSX prop logic to named variables before JSX.
11. Use `Pick<EntityInterface, 'field'>` when only specific properties are needed.
12. Do not add wrapper functions that only delegate to another function. A wrapper is acceptable only when it adds meaning, handles an edge case, or is required by a lint rule.
13. Use spread syntax for optional object params: `...(isPositiveNumber(value) && { value })`.
14. Group `useWatch` calls together near the other hooks in React components.
15. Public class methods come before private methods.
16. Always brace control-flow bodies.
17. Keep class boundaries cohesive. One-method classes are functions in disguise. Use a class only when it holds state, several cohesive methods share private helpers, or two or more consumers share the logic.
18. Do not add re-export-only files, except a package's entry files (see Layout). Re-export public package API directly from the package `index.ts`.
19. The single-consumer rule covers every artifact type: `*.util.ts`, `*.constant.ts`, reducers, type aliases, mapping records, and discriminated-union action types. Before creating one, grep for the name; if exactly one file imports it, inline it in that consumer (a module-level `const`, or a private member for a class consumer). Inline single-use helpers in their consumer. A coverage gate is never a reason to split a file. Never create a single-use util, interface, or wrapper to appease a lint rule or a review comment; fix the underlying design instead. Domain interfaces and enums may live in their own files for navigation even with one consumer.
20. Enum members are `UPPER_CASE` with `UPPER_CASE` string values (`TRANSFER = 'TRANSFER'`). When a pre-existing serialized value (storage key, persisted column, URL parameter) uses another casing, keep the value string and uppercase only the key. Magic strings that name a thing and are referenced at two or more sites (hook states, reducer action types, storage keys, subsystem names) become an enum. This applies to new code; existing enums are migrated opportunistically when touched.
21. Interface fields are `readonly` by default. An interface that is a mutable accumulator becomes a class with explicit mutation methods.
22. Do not reshape existing positional arguments into an object, array, tuple, or new interface to satisfy a lint rule such as `max-params`; split the implementation into smaller functions instead. Do not create single-field interfaces or type aliases: pass the field's value directly.
23. Component files contain imports, the inline `Props`, and the component. Shared behavior helpers and hooks belong in their owning module folders or in the child component that consumes them. Single-use behavior helpers stay inline in their consumer, as required by Rule 19. `lazy(() => import(...))` wrappers count as components and live in their own file so the dynamic-import boundary is a real split point.
24. Do not add hooks that only delegate to another hook plus constants, and do not add hooks whose whole body is one `useEffect` calling one side effect. A hook earns its place only when it composes state, refs, effects, or two or more sources with branching; otherwise inline it into the consumer or hoist the call to the provider that owns the service.
25. A `useEffect` cleanup that must run only on unmount reads its target through a stable ref (updated in a separate effect) with an empty dependency list, never through a function reconstructed each render. After an `await` inside an effect, read downstream values from the awaited result or a fresh ref read, never from the render-time closure.
26. Repeated JSX rows, list items, and card bodies become named components in their own files; `renderItem` and `.map()` callbacks only select the component and pass props. A component takes at most 8 props. Prop-relay components and boolean mode props are replaced by `children` composition and explicit variant components.
27. Never change app behavior only to satisfy E2E tests. E2E exercises real product behavior; app code may gain a stable selector or accessibility metadata only when that preserves or improves real UI semantics. Otherwise fix the flow, fixture, or harness.
28. Never `git add -f` a path that matches `.gitignore`. Keep it untracked unless the ignore rule itself is intentionally changed in review.
29. Rule 3 applies to every language in the repo, shell, SQL, YAML, and config included. At most one single-line header comment per file; explanations belong in a package doc or the PR description.
30. Over-engineering red flags to refactor before shipping: a config map that a naming convention would replace, parallel scripts that could share one implementation, a test larger than the code it covers, a single-consumer abstraction, and a wrapper that only renames.

## Layout

The repo follows the fleet architecture standard, the `repo-architecture` skill (#917). The lint plugin in `packages/lint` enforces it in every workspace, and no path is exempt from its layout rules.

- Every source file is `src/<module>/<kind>/<name>.<kind>.ts(x)`, at exactly that depth. A module is one capability named by a singular noun. Modules never nest, and `@generic` holds what two or more modules share.
- Kinds are the closed list in `settings.architecture.kinds`. `technique` (one solving technique) is this repo's addition to the standard.
- A file exports one entity, named after the file. Names in `enum`, `interface` and `type` files end in `Enum`, `Interface` and `Type`. Only a package's entry files re-export, by name, never with `export *`: `src/index.ts` and, for a declared entry point such as `./testing`, a file listed in `settings.architecture.entryFiles`. The apps have one each for the browser tests: `apps/game-app/src/selectors.ts` for test ids and `apps/landing-app/src/site.ts` for website constants.
- Tests are `test/<module>/<name>.test.ts`, where the module may be `@generic`, and shared fixtures are `test/@generic/<kind>/<name>.<kind>.ts`.
- A package imports another by its package name, or by an entry point its `exports` declares by name, and only the ones `settings.architecture.packageDirections` allows. A new dependency goes there and in the manifest. A package that only tests and scripts use goes in the `test` list of `{ "src": [], "test": [] }`, and shipped code may not import a test or a script.
- A relative import names the real file with its ending: `./card.tsx`, `../type/card.type.ts`. For a file with `.web`, `.ios` or `.android` variants it names the file without the platform, and Metro picks the variant. `architecture/import-ending` checks this; only `apps/game-app/app.config.js` is exempt, because Expo's loader needs paths without endings.

Enums and interfaces stay, and so does Unistyles. Every other difference from the standard needs the owner's yes and is recorded on #917.

## File Organization

- Each component file exports one component (lazy wrappers count). Extract sibling JSX helpers, render functions that return JSX, and local subcomponents into their own component files.
- React component props are named exactly `Props` and declared inline as `interface Props` in the component file. Do not use `type Props` for component props. Use a shared `*PropsInterface` only when the exact same props shape is consumed by multiple components.
- Use composition and explicit variant components instead of growing boolean prop combinations or opaque object prop bags.
- Prefer `children` for primary composed content instead of `render*` props or named content props.
- Pure helpers with multiple consumers are `util` files of the owning module, one per file. Inline single-use helpers in their consumer, including component files (Rule 19). Component files may also keep module-level data constants.

## Type Guards And Validation

Prefer `@rnw-community/shared` guards before writing manual primitive checks:

- `isDefined(value)` for nullish checks.
- `isNumber(value)` for numbers.
- `isString(value)` for strings.
- `isNotEmptyArray(value)` and `isEmptyArray(value)` for array length checks.
- `isNotEmptyString(value)` for non-empty strings.
- `isPositiveNumber(value)` for positive numbers.

Use `.filter(isDefined)` only when the mapped array can actually contain nullish values. Use Effect Schema for external data, persisted JSON, deep links, and API boundaries. Zod is a lint error.

## React And i18n

- React 19 Compiler is enabled for the app. Do not add `React.memo`, `useMemo`, or `useCallback` by default. Use manual memoization only when a framework API explicitly requires a stable callback identity.
- Do not add `forwardRef` for new components. Accept `ref` as a regular prop when React 19 native refs are enough.
- Prefer React's guidance for removing unnecessary Effects before adding state synchronization: https://react.dev/learn/you-might-not-need-an-effect
- Use React 19 ref callback cleanup and compiler-aware ref patterns where refs are the right tool: https://tkdodo.eu/blog/ref-callbacks-react-19-and-the-compiler
- Use the `t` macro for string props and non-JSX strings.
- Use `<Trans>` for direct JSX text children.
- Prefer `<Trans>` in JSX: `<Trans>Score</Trans>` instead of `{t\`Score\`}`.
- Use `plural(...)` from Lingui macros for count-sensitive user-facing text instead of concatenating counts with fixed singular/plural labels.
- Always write "russia" and "russian" in lowercase, also at the start of a sentence, in every text, commit and PR, and in every translation whose script has letter case (German: "russland").
- Do not call `i18n.t()`. Use `t`, `<Trans>`, `msg`, or `plural` macros so extraction stays static.
- After changing user-facing app text, run `bun run i18n:sync` from the root or `bun run --cwd apps/game-app i18n:sync` for the app only.
- Before PRs, run `bun run i18n:check` to prove `messages.po` and generated `messages.ts` files under `apps/game-app/src/i18n/locales` are current.

## Effect

All effectful logic runs on Effect v4 (`effect`, pinned exactly). API names are authoritative in `node_modules/effect/AGENTS.md`, `node_modules/effect/ai-docs/src/**`, and `node_modules/effect/dist/**/*.d.ts`. Load the `effect` skill before writing or reviewing logic; use `effect-v3-to-v4` when touching leftover v3 code. Never write v3 APIs (`Effect.Service`, `Context.Tag`, `catchAll`); v4 is `Context.Service` and `Effect.catch`.

**Binding.** New logic with IO, state, concurrency, time, or failure is Effect. No `async`/`await`, `try`/`throw`, `new Promise`, `setTimeout` loops, or `useEffect` fetches with cancelled flags except at the runtime edges. Pure code (grid math, parsers, mappers, encoders) stays plain TypeScript with no tag. Existing Promise-based generator, solver, and encoder code is not rewritten.

- **Packages.** `@suuudokuuu/progress` owns persisted schemas, SQL migrations, repositories, reactivity keys, tagged errors, and the domain services built on them. `apps/game-app` owns the platform SQL layers (native op-sqlite, web wa-sqlite), the app runtime, and the boot gate. Everything above the platform layer depends only on `SqlClient` and `Reactivity`.
- **Services.** Every service and repository is `class X extends Context.Service<X>()('@suuudokuuu/<pkg>/X', { make: Effect.gen(function* () { const dependency = yield* Dependency; return { method }; }) }) { static readonly layer = Layer.effect(X, X.make).pipe(Layer.provide(Dependency.layer)); }`. No constructors and no `this`: dependencies resolve once at the top of `make`, helpers and state are `make` locals, and the returned object is the contract. Callers use only the tag (`yield* X`, `Effect.flatMap(X, service => ...)`, never `X.use`). Layers are static values, so each service is built once per runtime. Do not add a service interface file.
- **Tracing.** Multi-step methods are `Effect.fn('X.method')(function* (...) {...})`. A method whose body is a single call is a plain arrow. Hot-loop helpers use `Effect.fnUntraced`. Never `console.*`.
- **Errors.** Every expected failure is a `Schema.TaggedError` class in the module `error/<name>.error.ts`, whether or not a caller handles it yet; a bug or a broken invariant is a defect. A platform, SDK, browser or native call that can fail is wrapped once, at that boundary, with `Effect.tryPromise`/`Effect.try` and a `catch` that returns the named error of that capability, keeping the `cause`; `Effect.promise`/`Effect.sync` are only for calls that cannot fail. A named error no caller can use ends at its module's edge with `Effect.orDie`. Recover only at edges (React, boot) with `Effect.catchTag`/`catchTags`/`catch`. Log failures once, at the edge, not inside services.
- **Schema.** Validate new unknown external input (deep links, persisted JSON, share payloads) with Effect `Schema` at the boundary (`Schema.decodeUnknownEffect`, `Schema.fromJsonString` for JSON columns), then pass typed values inward. Persisted row models are `Model.Class` or `Schema.Struct` in progress. Service signatures encode invariants: narrow the parameter type instead of accepting a wide input and silently dropping fields.
- **SQL.** Repositories are services over `SqlClient` and return Effects. Schema changes are a new migration added to the migration record in `packages/progress`, never an edit of a shipped migration. Atomic work uses `sql.withTransaction`, never a transaction argument threaded through signatures.
- **Reactivity.** Reads are atoms built from the app atom runtime with `withReactivity([keys])`, read in components with `useAtomValue` (a refreshing atom keeps its previous value, so no extra hook is needed). Every repository write ends with `sql.afterCommit(reactivity.invalidate([keys]))` (exceptions: `packages/progress/AGENTS.md`) using the key constants exported from progress, so readers refresh after the outermost commit and never after a rollback. High-frequency data such as the run clock has its own key so a tick re-renders only its readers.
- **Runtime.** One app `ManagedRuntime` and one atom runtime (`apps/game-app/src/storage/runtime`) share one memo map (`storage/constant/app-memo-map.constant.ts`) and one layer (`storage/layer/app.layer.ts`). Components run commands with `appRuntime.runPromise`; an effect started from `useEffect` uses `runFork` and interrupts the fiber in cleanup. No `Effect.runPromise`/`runSync` inside services.
- **Concurrency and time.** `Schedule`, `Effect.retry`/`repeat`, `Effect.timeout`, `Effect.sleep`, `Semaphore`, `FiberMap`, `Effect.acquireRelease`. Never `Promise.race`, generation counters, promise-chain mutexes, or boolean cancel flags.
- **Imports by subpath.** `import * as Effect from 'effect/Effect'`, never the `effect` barrel. Metro does not tree-shake, and the barrel adds megabytes to the bundle.
- **Diagnostics.** Effect diagnostics come from the Effect compiler: `tsconfig.effect-rules.json`, extended by the root `tsconfig.json`, holds every rule severity, the per-path overrides and plugin options such as `allowedUnstableApis`. Next.js needs its own `plugins` list, which replaces the inherited one, so the landing app adds the rules back in `apps/landing-app/tsconfig.effect.json`. `bun run lint` must report no errors.
- **Tests.** `bun test` with `@effect/vitest`: every test is `it.effect('...', () => Effect.gen(function* () {...}))`, with `it.layer` for shared layers and `makeTestSqlLayer()` from `packages/test-kit` for an in-memory database. No `async` test bodies, no `runPromise` or `try`/`catch` in tests; use `expect` from `bun:test` to check failures with `Effect.flip`/`Effect.exit`. Time-dependent tests use `TestClock`.

```ts
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Schema from "effect/Schema";

export class RunNotFoundError extends Schema.TaggedError<
  RunNotFoundError,
  { readonly brand: unique symbol }
>()("RunNotFoundError", {}) {}

export class RunService extends Context.Service<RunService>()("@suuudokuuu/progress/RunService", {
  make: Effect.gen(function* () {
    const runRepository = yield* RunRepository;

    return {
      resume: Effect.fn("RunService.resume")(function* () {
        const run = yield* runRepository.findCurrent();

        return yield* run ?? new RunNotFoundError();
      }),
    };
  }),
}) {
  static readonly layer = Layer.effect(RunService, RunService.make).pipe(
    Layer.provide(RunRepository.layer),
  );
}
```

## Testing

- Tests run on `bun test`: `bun run test` from the root, or `bunx --no-install turbo run test --filter=@suuudokuuu/<package>` for one package. Effect tests use `it.effect` from `@effect/vitest`, everything else imports from `bun:test`, including `expect`. Module mocking and `.only` are lint errors. `test:coverage` also holds each package to its line and function totals; Bun reports no branch coverage. They live in `packages/<package>/test/**/*.test.ts`, not colocated `.spec.ts` files. Cross-package scenarios live in `tests/*`; shared harness code lives in `packages/test-kit`, not in a scenario suite.
- `apps/game-app` and `apps/landing-app` host no unit tests. Pure logic that needs tests belongs in a domain package (`progress`, `generator`, ...); UI behavior is covered by the e2e suite and Playwright.
- Mobile E2E coverage (iOS and Android CI) lives under `e2e`, one test per user scenario.
- Web E2E coverage lives under `tests/web-tests` (Playwright against the Expo web export).
- Add or update tests when changing puzzle generation, solving, serialization, scoring, SQL migrations, repositories, or externally visible behavior.

## Agent Orchestration And Model Economy

- The primary agent is the brains: it plans, analyzes, decides, and reviews. It owns architecture, ambiguous decisions, cross-package integration, and final verification, and must not burn its own context on mechanical execution.
- Delegate execution work (file edits, migrations, repetitive refactors, running validation, log digging, CI forensics) to subagents with bounded scope, clear file ownership, and acceptance tests.
- Pick the cheapest capable worker per task: the smallest tier for mechanical edits, searches, translations, and routine test migration; a balanced tier with moderate reasoning for ordinary implementation; the strongest tier only for novel algorithms, high-risk debugging, architecture, and final review.
- Set the lowest reasoning effort that fits the task; raise it only for verification and judging stages where correctness is critical.
- Delegated prompts are self-contained: paths, rules, constraints, and validation steps, so no round-trips are wasted. They must name the skills to load (always `effect` before touching logic) and the files the worker may edit.
- Prefer cheap execution plus targeted verification over an expensive single-shot run. Do not spawn a top-tier worker for work a cheaper one can do and the orchestrator can verify.
- Avoid duplicate investigation across workers, and verify every returned change independently before integration.
- For cross-cutting sweeps that must not miss a reference (renames, copy updates across packages and locales), build or query a project knowledge graph instead of repeating broad greps, then confirm with a targeted grep. Keep generated graph output uncommitted.

## Issue Tracking

Work is tracked as GitHub issues linked as native sub-issues of the relevant epic, never as task-list checkboxes. A checkbox list in an epic body is a reading aid, not the source of truth. GitHub caps sub-issues at 100 per epic, so a larger program splits into phase epics.

Every issue states acceptance criteria and the validation commands required to close it.

Label taxonomy (`gh label list --repo vitalyiegorov/suuudokuuu` has the exact wording):

- `status:*`: `ready` | `in-progress` | `blocked` | `review`
- `kind:*`: `bug` | `feat` | `chore` | `test` | `docs` | `perf` | `regression` | `epic`
- `priority:*`: `P0` blocker | `P1` schedule now | `P2` do when the area is open | `P3` nice to have
- `needs:*`: `decision` | `repro` | `triage` | `image-generation` (the issue body is a ready-to-use image-generation brief; see the `store-media` skill)
- `agent:*`: which agent claimed the issue (for example `agent:claude`)
- `area:*`: one per package (`app`, `ui`, `theme`, `landing`, `progress`, `generator`, `techniques`, `puzzle-forge`, `rating`, `field-core`, `field-dom`, `encoder`, `hell-corpus`, `grid-vision`) plus cross-cutting `ci`, `e2e`, `app-store`, `google-play`, `aso`, `media`

Claiming an issue: post a comment in this exact format, then set `status:in-progress` and `agent:<model>`.

```text
CLAIM <UTC timestamp> - model: <model> - session: <session id>
Scope: <what you will and will not do>
Files: <files you expect to touch>
Expires: <timestamp about 4h out>
```

An expired claim is void; anyone may reclaim the issue. When a PR opens against the issue, set `status:review` (removing `status:in-progress`) and comment with the PR reference. One PR per issue. Branch names are `type/kebab-slug` with the commit type as the prefix. PR titles follow the same `type(scope): description` convention as commits. Close the issue with evidence: the merged PR plus the validation output that proves the acceptance criteria pass.

The coordinating agent runs builds, gates, and git operations; delegated workers keep their edits to the files listed in their claim.

## Git Commits And Pull Requests

Use Conventional Commits for commit messages and PR titles:

```text
type(scope): short description
```

Scopes are `game-app`, `ui`, `theme`, `progress`, `test-kit`, `landing-app`, `generator`, `solver-core`, `solver-dlx`, `solver-bitmask`, `techniques`, `rating`, `puzzle-forge`, `encoder`, `hell-corpus`, `grid-vision`, `field-core`, `field-dom`, and `mcp-app`. Omit the scope for repo-wide docs, tooling, skills, or workspace configuration.

Use these types: `feat`, `fix`, `refactor`, `chore`, `docs`, `ci`, `test`, `i18n`, `perf`, and `build`.

Never mention AI tools, bots, generated output, co-authors, or automation services in commits, PR titles, or PR descriptions.

- PR and issue screenshots and videos go on GitHub itself: attach them with the GitHub CLI `--attach` flag (gh ≥ 2.99). `gh pr create|edit|comment` and `gh issue create|comment` accept repeatable `--attach './before.png#Alt text'`; reference the file in the body as Markdown, `![Before](./before.png)`, outside code spans, and gh swaps in the uploaded URL. This works in private repos, so never push media to a branch (`pr-media`, `media/*`, `pr-assets/*`) or to another repo. Never upload real user data. Uploading needs a user login (`gh auth login`); GitHub App installation tokens cannot upload attachments, so without a user login ask the owner to attach the media, never push it to a branch.

## Workflow

- Commit after every accepted change. Each user-approved fix or feature increment gets its own focused Conventional Commit, validated once at the end (see Commands), instead of batching unrelated changes or leaving approved work uncommitted.
- A non-trivial PR needs a passing `code-council` review of its whole diff before it merges. The council also looks for overengineering, so there are no separate simplification passes.
- Never commit agent-written plan, note, or report Markdown unless explicitly requested. Keep session notes untracked and ignored (`docs/plans`, `.scratch`).

Fill in every section of `.github/pull_request_template.md`. `scripts/validate-pr.mjs` runs in `pr-title.yml` and fails the PR without them:

- `## Linked issues and decisions`: one `Closes #123` line per finished issue, `Refs #123` for related ones, and the decisions made.
- `## Release notes`: one publishable line.
- `## Verification`: the commands run, their outcomes and any gaps.
- `## Remaining risks and rollout`: what is left, or that nothing is.
- `## Council review`: ends with `Final judge: ship <score of 8.5 or more>/10 at <head SHA>`. A draft PR is checked without this line.

The same workflow checks the PR title and every commit in the range against Conventional Commits, and rejects merge commits and CI skip directives.

## Releases

Merging to `main` ships nothing. Only the owner releases; agents never start a release, a deploy, an OTA, a store build or a store submission unasked.

1. `gh workflow run release.yml` opens or updates the `chore: release v<version>` PR. release-please takes the version and `CHANGELOG.md` from the Conventional Commits since the last tag and writes one version to the root and every `apps/*/package.json` and `packages/*/package.json`, the two plugin manifests in `apps/mcp-app/store` and `.release-please-manifest.json`. Never edit those by hand.
   Run it again before merging if `main` moved, or the new commits ship under the old version without a changelog entry. Check that the PR changes only versions and the changelog.
2. Merging that PR creates the tag and the GitHub release. The code quality checks and web E2E run on that commit. When they pass, the release is marked as latest and `deploy-production.yml` deploys the website from its tag. When they fail, nothing deploys, and store builds and production OTAs refuse that tag.
   The nightly run of `deploy-production.yml` always deploys the release marked as latest, so it never ships unreleased or unchecked code.
3. Store build: `gh workflow run native-publish.yml --ref v<version>`, once the release is marked as latest. It uploads iOS to TestFlight and Android to the Play internal track, and records the runtime version of each build on the release. Nothing reaches users yet. Test both builds.
4. Stores: a separate step that needs its own yes from the owner. `gh workflow run store-release.yml --ref v<version>` only prints the plan. Adding `-f dry_run=false` submits the iOS build for App Review, which publishes it by itself once approved, and promotes the Play internal release to production.

Before step 1, commit store release notes in every language that cover everything since the last store build (`apps/game-app/fastlane/README.md`); the script only looks back to the last tag, so add older changes by hand. Check that the version will be higher than the one live on the App Store.

- If a job after `Release PR and tag` fails for a reason outside the code, use "Re-run failed jobs". A fresh run finds no pending release and skips the deploy. If the code is wrong, fix it on `main` and release a new version.
- If `Release PR and tag` failed after it created the tag, re-run it once. It fails again, but clears the `autorelease: pending` label that blocks the next release PR. That version stays undeployed; release a new one.
- Roll the website back with `gh release edit v<older version> --latest`, then `gh workflow run deploy-production.yml`.
- PRs are squashed, so only the PR title and description reach the changelog. To force a version, for example when the App Store is ahead, end the description of a PR, after its council section, with a `## Version` section that holds only `Release-As: x.y.z`. Merge it before step 1. Nothing may follow that line: with text below it, release-please ignores the version. The release PR then has the normal next version, or none opens and the run warns, so check the version it proposes. If it is wrong, add this to the description of the merged PR and repeat step 1:

  ```text
  BEGIN_COMMIT_OVERRIDE
  ci: title of the PR (#123)

  Release-As: x.y.z
  END_COMMIT_OVERRIDE
  ```

- `GITHUB_TOKEN` opens the release PR, so the required checks `Required CI` and `Lint the PR Title` do not start by themselves. The owner either approves its workflow runs and merges when they pass, or merges with admin rights; the checks in step 2 run in both cases. `validate-pr.mjs` accepts this PR without the sections above.
- Store builds and production OTAs accept a release tag only while its release is marked as latest. OTAs also run from a `hotfix/*` branch, never from `main`.
- An OTA reaches only installs with the same runtime version, and `ota-production.yml` refuses a runtime that differs from the last recorded store build. After a native change, users get the new code only through steps 3 and 4. Until step 3 has run, fix the version in the stores from a `hotfix/*` branch cut from its tag.
- The Android store build runs on the self-hosted 16 GiB pool `trf-linux-amd64-4x16`. The first store build after this change proves it: check that the Android build job ran on a `trf-linux-4x16-*` runner and uploaded the AAB. If the pool cannot build it, set `android-runner-labels` in `native-publish.yml` back to `'["ubuntu-latest"]'` and release a new version, because a store build uses the workflow file of its tag.

## PR Review

- Read and analyze every review comment, including those from bots. Fetch all of them: inline comments (`gh api repos/<owner>/<repo>/pulls/<n>/comments`) and nitpicks collapsed inside `<details>` blocks, which `gh pr view` truncates.
- Validate each finding against the codebase before judging it: read the cited code, trace the behavior, and check the convention the reviewer invokes against what the repo actually does. Bots routinely generalize a rule from one package to another, cite a guideline that has a documented exception, or flag duplication that `bun run cpd` already passes. State a verdict per finding (valid, partially valid, or invalid) with the concrete evidence.
- Act on the verdicts on the PR thread. Valid or partially valid: fix the root cause (not necessarily the literal suggested diff) and reply on the thread describing the fix. Invalid: reply with line-level evidence and resolve it. Never apply a suggested diff blindly, and never merge with an unanswered thread. When a valid finding would widen the PR, file a follow-up issue and say so on the thread.
- Never lower a timeout, weaken an assertion, or relax a test on a reviewer's say-so when the test has not been run.
- Note when a bot review is incomplete (rate limits, partial runs, reviews older than the latest commits) instead of implying the PR came back clean.
- Fix review feedback without utility sprawl (Engineering Rule 19).
- Review all changed files before finishing, especially imports, stale docs, and unnecessary abstractions.

## Approved Lint Disable Comments

Do not add disable comments casually. These are the only pre-approved shapes:

```typescript
// oxlint-disable-next-line max-statements -- Form orchestration component with multiple hooks and handlers
```

```typescript
// oxlint-disable-next-line max-lines-per-function -- Layout/form component requires many lines
```

Algorithm-heavy techniques/generator exceptions require a short, human-readable justification and should stay local to the narrow method.

## Important Notes

- Use `bun`, never `npm`, `pnpm` or `yarn`; only the standalone `e2e` project installs with `npm`.
- The TypeScript `lib` is `ES2022` plus the `ES2024.Object`/`Collection`/`Promise`/`String` and `ESNext.Collection`/`Iterator`/`Promise` entries, plus `types/hermes-runtime.d.ts`, which declares only the newer built-ins the shipped Hermes engine implements. Node runs the tests, so a newer API compiles and passes tests yet throws on device; never raise `lib` or add a declaration without checking the Hermes version in `apps/game-app` supports it.
- The root config has no `DOM` lib and no `node` types, so domain packages cannot reach browser or Node globals; only `game-app`, `ui`, `field-dom`, `landing-app` and `web-tests` add `DOM`, and only Node-run code (tests, scripts, `test-kit`, `vercel-functions`) adds `node`. Hermes has no `Intl.Segmenter`, `ListFormat`, `RelativeTimeFormat`, `DisplayNames`, `Locale` or `PluralRules` (the app polyfills `PluralRules` for Lingui), no global `crypto`, `SharedArrayBuffer` or `Atomics` (lint forbids them), and its `localeCompare` collates per platform, so sort machine keys by code unit.
- Do not modify `.jscpd.json`; fix duplication in source or restructure narrowly.
- Do not edit generated Lingui `messages.ts` by hand.
- Prefer existing package patterns over importing Budgie rules that only made sense for finance, AI services, bank sync, or Next.js landing pages.
