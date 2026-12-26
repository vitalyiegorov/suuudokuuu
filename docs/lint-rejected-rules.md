# Lint rules not enabled

`tsconfig.effect-rules.json` lists the rules of the `@effect/tsgo` `strict` preset; `.oxlintrc.json`, read by `bun lint`, turns on `correctness`, `suspicious`, `pedantic` and `perf` as errors. `nursery`, `style` and `restriction` stay off as categories, with single rules picked from them.

A rule of a plugin only takes effect in an override that lists that plugin, so the `off` entries live in the override that loads the plugin. To audit, set a rule to `error`, run `bun run lint`, then fix the hits or record the rule here. Hit counts are from 2026-12-22 with Oxlint 1.98.0.

## Off everywhere

| Rule                                      | Hits | Why                                                                                                             |
| ----------------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------- |
| `import/max-dependencies`                 | 262  | Composition files import many modules by design                                                                 |
| `import/no-unassigned-import`             | 25   | CSS, polyfills and runtime setup are side-effect imports                                                        |
| `typescript/no-unsafe-enum-assignment`    | 104  | Route params and persisted values are enum strings; no safe autofix                                             |
| `typescript/prefer-enum-initializers`     | 37   | Several enums persist their numeric values                                                                      |
| `unicorn/no-array-callback-reference`     | 291  | Misfires on Effect data-first calls                                                                             |
| `unicorn/no-array-sort`                   | 77   | Hermes support for `toSorted` is not proven                                                                     |
| `unicorn/no-array-reverse`                | 5    | Every hit reverses a fresh copy, so nothing shared is mutated                                                   |
| `unicorn/consistent-function-scoping`     | 25   | Style; moving closures out creates single-use module helpers                                                    |
| `unicorn/prefer-number-coercion`          | 22   | `Number` parses differently from `parseInt`                                                                     |
| `unicorn/prefer-set-has`                  | 17   | Style; small fixed arrays                                                                                       |
| `unicorn/prefer-array-find`               | 15   | `find` widens the type to `T \| undefined`                                                                      |
| `unicorn/prefer-array-index-of`           | 3    | `indexOf(document.activeElement)` does not type-check                                                           |
| `unicorn/prefer-at`                       | 7    | `at` widens the type to `T \| undefined`                                                                        |
| `unicorn/prefer-blob-reading-methods`     | 0    | React Native's `Blob` has no `text()` or `arrayBuffer()`                                                        |
| `unicorn/prefer-event-target`             | 0    | Hermes has no `EventTarget` to extend                                                                           |
| `unicorn/no-document-cookie`              | 0    | The Cookie Store API it asks for is missing from older Safari versions                                          |
| `typescript/prefer-reduce-type-parameter` | 0    | Its autofix can write invalid syntax, and `typescript/no-unsafe-type-assertion` already reports narrowing casts |
| `unicorn/prefer-code-point`               | 9    | `codePointAt` differs from `charCodeAt` in the codecs                                                           |
| `unicorn/prefer-top-level-await`          | 7    | Style; script entry points call `main()`                                                                        |
| `unicorn/no-new-array`                    | 7    | Style; preallocation by length                                                                                  |
| `unicorn/no-useless-switch-case`          | 6    | Conflicts with `typescript/switch-exhaustiveness-check`                                                         |
| `unicorn/no-useless-undefined`            | 4    | Tests and returns pass `undefined` on purpose                                                                   |
| `unicorn/no-useless-spread`               | 2    | Listeners are copied so one can unsubscribe while being notified                                                |
| `unicorn/prefer-single-call`              | 5    | Style                                                                                                           |
| `unicorn/prefer-dom-node-dataset`         | 5    | Playwright specs read attributes by name                                                                        |
| `unicorn/prefer-query-selector`           | 2    | `getElementById` is exact                                                                                       |
| `oxc/no-map-spread`                       | 16   | Spread in `map` is the immutable form                                                                           |
| `react/todo`                              | 28   | Oxlint 1.98 React Compiler cannot lower Lingui tagged templates that the Babel macro removes first              |
| `react/no-array-index-key`                | 21   | Board cells are positional and never reorder                                                                    |
| `react/exhaustive-effect-dependencies`    | 6    | Following it changes when effects run                                                                           |
| `react/capitalized-calls`                 | 6    | `Gesture.Tap()` style builders are not components                                                               |
| `react/no-unstable-nested-components`     | 4    | Expo Router `tabBarIcon` is a render callback                                                                   |
| `react/no-react-children`                 | 3    | The `Children` utilities are used on purpose                                                                    |
| `jsx-a11y/prefer-tag-over-role`           | 17   | Board markup uses ARIA grid roles; other tags change the DOM and styles                                         |
| `jsx-a11y/interactive-supports-focus`     | 2    | Grid containers use roving focus on cells                                                                       |
| `jsx-a11y/control-has-associated-label`   | 2    | Read-only board cells                                                                                           |
| `vitest/no-conditional-in-test`           | 121  | Table and corpus tests branch on fixtures                                                                       |
| `vitest/require-to-throw-message`         | 20   | Messages are not part of the tested contract                                                                    |

Rules already off before this audit keep their entry in `.oxlintrc.json`.

## Rules of the shared standard not enabled

Hit counts are from 2026-12-23. Each needs a change in behaviour, message source or file layout, or more edits than a tooling change should carry.

| Rule                              | Hits | Why                                                           |
| --------------------------------- | ---- | ------------------------------------------------------------- |
| `import/no-default-export`        | 151  | Expo Router, Next.js and tool configs require default exports |
| `lingui/consistent-plural-format` | 16   | Changes message source and the compiled catalogs              |
| `react-effect/no-event-handler`   | 5    | Moving the logic out of the effect changes when it runs       |

## Off in one place

| Rule                                    | Where                                                 | Hits | Why                                                                                                                                                                                   |
| --------------------------------------- | ----------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no-redeclare`                          | `**/*.{ts,tsx,mts,cts}`                               | 1    | A const and an interface share one name on purpose                                                                                                                                    |
| `unicorn/prefer-response-static-json`   | Not enabled outside `packages/landing`                | 0    | React Native's `Response` has no static `json`, so the rewrite crashes at runtime                                                                                                     |
| `oxc/erasing-op`                        | `field-to-grid.test.ts`                               | 2    | `0 * GRID_SIZE + 3` documents the row and column                                                                                                                                      |
| `unicorn/filename-case`                 | `[completedAt].tsx`                                   | 1    | Expo Router takes the `completedAt` route parameter from the file name                                                                                                                |
| `max-lines-per-function`                | `**/*.{js,mjs,cjs}`                                   | 3    | Expo config and corpus build scripts                                                                                                                                                  |
| `no-underscore-dangle`                  | `**/*.{js,mjs,cjs}`                                   | 1    | Expo registry global in a Metro shim                                                                                                                                                  |
| `id-length`                             | `font-size-multipliers.constant.ts`                   | 2    | `s` and `m` are persisted setting values                                                                                                                                              |
| `max-statements`                        | 18 listed files                                       | 10   | 5 of the listed files have the 10 hits, and splitting them is separate work. The others no longer need the entry and leave the list in #944. The solver and classifier hot loops stay |
| `no-bitwise`                            | 26 listed files                                       | 138  | Packed puzzle records, digit and position sets as bit masks, mulberry32 and FNV-1a                                                                                                    |
| `no-magic-numbers`                      | `packages/encoder/test/**/*.test.ts`                  | 115  | Codec tests spell out cell indexes, values and timestamps                                                                                                                             |
| `no-magic-numbers`                      | `game-state-to-string.test.ts`                        | 10   | Same as the codec tests: the encoded state is compared with literal values                                                                                                            |
| `no-magic-numbers`                      | `create-seeded-random.util.ts`                        | 5    | The defining constants of mulberry32                                                                                                                                                  |
| `architecture/export-matches-file-name` | `packages/progress/src/database/migration/000[1-9]-*` | 9    | Shipped migrations stay untouched, and their export names leave out the number. New ones are named `migration<number><Name>`, which the rule accepts                                  |
| `effecttsgo/missing-concurrency-option` | migrations `0001` and `0002`                          | 2    | Shipped migrations stay untouched. Their effects run one by one, which is the default                                                                                                 |

## Architecture rules

`packages/lint` is the lint plugin of the fleet architecture standard. It is copied unchanged, so a new version is a plain copy. The linter and the formatter skip its files only until this repo uses the standard's own settings (#944, #946). Its own tests run in `bun run test`.

The last two overrides in `.oxlintrc.json` turn its rules off for the paths that have not moved to the standard layout yet: whole packages for the layout rules, `module-boundaries` only in `packages/app/src/@generic` and `tests/web-tests`. The full run had 3,197 hits on 2026-12-25. The lists only shrink, and #917 ends when both are gone.

## Warnings

`typescript/no-deprecated` stays a warning (23 hits) until #945 fixes them, so `bun run lint` does not pass `--deny-warnings`.
