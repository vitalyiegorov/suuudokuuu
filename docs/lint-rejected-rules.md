# Lint rules not enabled

`tsconfig.effect-rules.json` lists the rules of the `@effect/tsgo` `strict` preset; `.oxlintrc.json`, read by `bun lint`, turns on `correctness`, `suspicious`, `pedantic` and `perf` as errors. `nursery`, `style` and `restriction` stay off as categories, with single rules picked from them.

A rule of a plugin only takes effect in an override that lists that plugin, so the `off` entries live in the override that loads the plugin. To audit, set a rule to `error`, run `bun run lint`, then fix the hits or record the rule here. Hit counts are from 2026-12-26 with Oxlint 1.98.0. An `off` entry without a row here is a mistake.

## Off everywhere

| Rule                                         | Hits | Why                                                                                                                  |
| -------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------- |
| `import/no-unassigned-import`                | 25   | CSS, polyfills and runtime setup are side-effect imports                                                             |
| `jsx-a11y/control-has-associated-label`      | 2    | Read-only board cells                                                                                                |
| `jsx-a11y/interactive-supports-focus`        | 2    | Grid containers use roving focus on cells                                                                            |
| `jsx-a11y/prefer-tag-over-role`              | 17   | Board markup uses ARIA grid roles; other tags change the DOM and styles                                              |
| `nextjs/no-img-element`                      | 6    | The site is a static export, so `next/image` has no server to resize images                                          |
| `oxc/no-map-spread`                          | 16   | Spread in `map` is the immutable form                                                                                |
| `react/capitalized-calls`                    | 6    | `Gesture.Tap()` style builders are not components                                                                    |
| `react/exhaustive-effect-dependencies`       | 7    | Following it changes when effects run                                                                                |
| `react/no-array-index-key`                   | 22   | Board cells are positional and never reorder                                                                         |
| `react/react-in-jsx-scope`                   | 6955 | Obsolete with the automatic JSX runtime                                                                              |
| `require-await`                              | 7    | Duplicates `typescript/require-await`, which understands types and is on                                             |
| `typescript/prefer-readonly-parameter-types` | 3287 | Types of React, Effect and Expo are not deeply readonly, so it flags parameters we cannot change                     |
| `unicorn/consistent-function-scoping`        | 28   | Moves handlers out of components, but a component file holds only the component (`AGENTS.md`, rule 23)               |
| `unicorn/no-array-callback-reference`        | 291  | Misfires on Effect data-first calls                                                                                  |
| `unicorn/no-useless-switch-case`             | 5    | Conflicts with `default-case` and `typescript/switch-exhaustiveness-check`, which need both the case and the default |
| `unicorn/prefer-blob-reading-methods`        | 0    | React Native's `Blob` has no `text()` or `arrayBuffer()`                                                             |
| `unicorn/prefer-code-point`                  | 9    | `codePointAt` differs from `charCodeAt` in the codecs                                                                |
| `unicorn/prefer-event-target`                | 0    | Hermes has no `EventTarget` to extend                                                                                |
| `unicorn/prefer-number-coercion`             | 23   | `Number` parses differently from `parseInt` and `parseFloat`                                                         |

## Differs from the shared standard

| Rule                              | Standard           | Here                       | Hits at the standard | Why                                                                        |
| --------------------------------- | ------------------ | -------------------------- | -------------------- | -------------------------------------------------------------------------- |
| `typescript/no-empty-object-type` | No empty interface | Allowed with one `extends` | 7                    | Props are named `Props` in the component file, and Unistyles needs its two |
| `react/jsx-filename-extension`    | Only with JSX      | `.tsx` also without JSX    | 23                   | The files are renamed when the app and the website move (#917)             |

## Not done yet

The standard applies to these rules too. They are follow-ups of #944.

| Rule                              | Standard                   | Here                                                                 | Hits at the standard |
| --------------------------------- | -------------------------- | -------------------------------------------------------------------- | -------------------- |
| `import/max-dependencies`         | 20                         | 25, without type imports                                             | 17                   |
| `max-lines-per-function`          | 80                         | 85                                                                   | 6                    |
| `max-lines`                       | 300                        | 750 in scripts and the e2e project, 500 in services and repositories | 6, 1                 |
| `max-params`                      | 3                          | 4, and 6 in scripts and the e2e project                              | 99, 7 over 4         |
| `effectTryWithoutCatch` (Effect)  | On                         | Off                                                                  | 38                   |
| `lingui/consistent-plural-format` | On                         | Off                                                                  | 16                   |
| `react-effect/no-event-handler`   | On                         | Off                                                                  | 5                    |
| `react/no-react-children`         | On                         | Off                                                                  | 3                    |
| `unicorn/no-array-sort`           | On with `allowAfterSpread` | Off                                                                  | 43                   |
| `unicorn/no-document-cookie`      | On                         | Off                                                                  | 0                    |
| `unicorn/prefer-array-index-of`   | On                         | Off                                                                  | 4                    |

## Off in one place

| Rule                                                                           | Where                                                                        | Hits            | Why                                                                                                                                                  |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `import/max-dependencies`                                                      | Screens, website pages, two registries, the migration test                   | 34              | Composition files import many modules by design                                                                                                      |
| `import/no-default-export`                                                     | Expo Router and Next.js files, server functions, tool configs, the MCP entry | 151             | Their frameworks load the default export                                                                                                             |
| `func-style`, `no-console`, `no-await-in-loop`, `no-undefined`                 | Scripts and the e2e project                                                  | 78, 87, 107, 56 | Command-line programs print and run step by step. `no-await-in-loop` and `no-undefined` include the tests                                            |
| `lingui/no-unlocalized-strings`                                                | Scripts, server functions and tests                                          | 5330            | Their text is not shown in the app                                                                                                                   |
| `n/no-extraneous-import`                                                       | Scripts with a nested `package.json`                                         | 33              | The rule cannot see the workspace that owns the dependencies. Knip checks them                                                                       |
| `max-lines`                                                                    | Tests                                                                        | 14              | A test file covers one source file or scenario (`test/<module>/<name>.test.ts`), so it is not split by size                                          |
| `max-lines-per-function`, `max-statements`, `no-await-in-loop`, `no-undefined` | Tests                                                                        | 48, 51, 107, 56 | A `describe` block is one function, steps run in order, and `undefined` is a tested input                                                            |
| `typescript/no-non-null-assertion`                                             | 11 listed files in `packages/grid-vision`                                    | 71              | Reads in the pixel loops only. Handling a missing value there made recognition 15 to 29% slower on Hermes, `!` at most 2.1%                          |
| `unicorn/no-new-array`                                                         | 3 hot files in `packages/techniques`                                         | 3               | `Array.from` runs a callback per item. These arrays are made for every search                                                                        |
| `unicorn/prefer-at`                                                            | `aic.technique.ts`                                                           | 1               | `at` in the chain search makes a logical solve 3% slower on Hermes                                                                                   |
| `vitest/no-conditional-in-test`                                                | Tests                                                                        | 278             | Table and corpus tests branch on fixtures                                                                                                            |
| `unicorn/prefer-response-static-json`                                          | Not enabled outside `packages/landing`                                       | 0               | React Native's `Response` has no static `json`, so the rewrite crashes at runtime                                                                    |
| `oxc/erasing-op`                                                               | `field-to-grid.test.ts`                                                      | 2               | `0 * GRID_SIZE + 3` documents the row and column                                                                                                     |
| `unicorn/prefer-dom-node-dataset`                                              | `tests/web-tests`                                                            | 5               | `Element`, which these tests read, has no `dataset` type                                                                                             |
| `no-restricted-globals`                                                        | Scripts and the e2e project                                                  | 0               | They run on Node, which has the globals that Hermes lacks                                                                                            |
| `unicorn/filename-case`                                                        | `[completedAt].tsx`                                                          | 1               | Expo Router takes the `completedAt` route parameter from the file name                                                                               |
| `max-lines-per-function`                                                       | Services and repositories                                                    | 1               | `make` holds every method of a service                                                                                                               |
| `max-lines-per-function`                                                       | Website pages                                                                | 67              | A page is one long piece of text and markup                                                                                                          |
| `max-lines-per-function`                                                       | `**/*.{js,mjs,cjs}`                                                          | 3               | Expo config and corpus build scripts                                                                                                                 |
| `no-underscore-dangle`                                                         | `**/*.{js,mjs,cjs}`                                                          | 1               | Expo registry global in a Metro shim                                                                                                                 |
| `id-length`                                                                    | `font-size-multipliers.constant.ts`                                          | 2               | `s` and `m` are persisted setting values                                                                                                             |
| `max-statements`                                                               | 5 listed files                                                               | 11              | Pixel and solver hot loops. A function call per step costs more than the step                                                                        |
| `no-bitwise`                                                                   | 26 listed files                                                              | 138             | Packed puzzle records, digit and position sets as bit masks, mulberry32 and FNV-1a                                                                   |
| `no-magic-numbers`                                                             | `packages/encoder/test/**/*.test.ts`                                         | 115             | Codec tests spell out cell indexes, values and timestamps                                                                                            |
| `no-magic-numbers`                                                             | `game-state-to-string.test.ts`                                               | 10              | Same as the codec tests: the encoded state is compared with literal values                                                                           |
| `no-magic-numbers`                                                             | `create-seeded-random.util.ts`                                               | 5               | The defining constants of mulberry32                                                                                                                 |
| `architecture/export-matches-file-name`                                        | `packages/progress/src/database/migration/000[1-9]-*`                        | 9               | Shipped migrations stay untouched, and their export names leave out the number. New ones are named `migration<number><Name>`, which the rule accepts |
| `effecttsgo/missing-concurrency-option`                                        | migrations `0001` and `0002`                                                 | 2               | Shipped migrations stay untouched. Their effects run one by one, which is the default                                                                |

## Architecture rules

`packages/lint` is the lint plugin of the fleet architecture standard. It is copied unchanged, so a new version is a plain copy. The linter and the formatter skip its files only until this repo uses the standard's own settings (#944, #946). Its own tests run in `bun run test`.

The last two overrides in `.oxlintrc.json` turn its rules (`file-layout`, `one-export-per-file`, `export-matches-file-name`, `no-barrel`, `hook-calls-hook` and `module-boundaries`) off for the paths that have not moved to the standard layout yet: whole packages for the layout rules, `module-boundaries` only in `packages/app/src/@generic` and `tests/web-tests`. The full run had 3,197 hits on 2026-12-25. The lists only shrink, and #917 ends when both are gone.

## Warnings

`typescript/no-deprecated` stays a warning (23 hits) until #945 fixes them, so `bun run lint` does not pass `--deny-warnings`.
