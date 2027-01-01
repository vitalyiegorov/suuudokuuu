# Generator Package

Pure TypeScript Sudoku generation, gameplay state, navigation, and scoring engine. It exports the `Sudoku` class, difficulty config, field/cell interfaces, and scored-cell helpers; machine solving lives in the `@suuudokuuu/solver-*` packages.

## Commands

```bash
bun run typecheck
bun run test
bun run test:coverage
```

## Structure

One module, `src/sudoku`:

- `class/sudoku.class.ts` is `Sudoku`: generation, gameplay, navigation and scoring. It extends `SerializableSudoku`, which holds the fields and reads and writes puzzle strings.
- `constant/default-sudoku-config.constant.ts` is the config every caller starts from.
- `interface/`, `enum/` and `util/` hold the cell, field and score shapes and the pure helpers.

## Domain Rules

1. Preserve the public `Sudoku` API unless the app and tests are updated in the same change.
2. `field` is the solved grid; `gameField` is the playable grid; `emptyField` is the blank template.
3. A cell uses `x`, `y`, `value`, and `group`. Keep coordinate semantics consistent across app, generator, and encoder.
4. Blank cells use the configured blank value, currently `0`.
5. Puzzle generation must keep a unique solution. Use `SolverInterface.countSolutions(grid, UNIQUENESS_COUNT_LIMIT)` or equivalent uniqueness checks before accepting clue removal. `Sudoku` uses `BitmaskSolver.hasSolutionWithout(grid, cell, digit)`: the board was unique before the clue left, so it stays unique unless a solution puts another digit in that cell.
6. `DifficultyEnum` values are serialized into app history and UI. Changing names or values requires app migrations, i18n updates, and tests.
7. `defaultSudokuConfig.difficultyBlankCells` is frozen for every tier that already shipped. It is the legacy blank-count table that `convertFieldFromString` uses to label pre-trailer shared links, and changing a number relabels links players already hold. Blank-cell targets for newly created puzzles live in `@suuudokuuu/puzzle-forge`, which passes its own cloned config into `create`.
8. The generator knows nothing about solving techniques. `techniques` depends on `generator`, so a technique import here would be a dependency cycle. Technique-aware puzzle acceptance belongs in `@suuudokuuu/puzzle-forge`.
9. `Hell` and `Infinity` are corpus-only difficulties: the app never calls `Sudoku.create()` for them, so their `difficultyBlankCells` entries do not drive clue removal. `Hell`'s entry (64) happens to equal every corpus puzzle's real blank count, so blank-count inference (`SerializableSudoku.convertFieldFromString`) still resolves it correctly. `Infinity` puzzles are curated by Sudoku Explainer rating, not clue count, so their real blank count (~58-60) varies and collides with `Nightmare`/`Hell`; `Infinity`'s entry (81, a full-board sentinel) only keeps the threshold table monotonic and satisfies the `Record<DifficultyEnum, number>` type. It does not make `Infinity` reachable by inference for realistic puzzles — callers that need to know a puzzle is `Infinity` must carry the difficulty explicitly (see the encoder's rating trailer) rather than relying on blank-count inference.

## Algorithm Rules

1. Treat the generator's clue-removal loop and its solver-backed uniqueness checks as invariant-heavy code. Small readability refactors are fine; broad rewrites need focused tests first.
2. Keep solver methods deterministic for a given field. Randomness belongs in generation and shuffle steps.
3. All generation randomness flows through `config.random`, a `SeededRandomType` from `@suuudokuuu/solver-core`. `defaultSudokuConfig.random` is `Math.random`, so every existing caller is unchanged, and passing `createSeededRandom(seed)` in a cloned config makes `create()` fully reproducible. `shuffle` takes the generator as a required argument precisely so a new randomness site cannot silently reach for `Math.random`: never call `Math.random` inside this package. `test/sudoku/sudoku-seeded-generation.test.ts` proves same-seed reproducibility, and the daily challenge's seed derivation is documented in `packages/puzzle-forge/AGENTS.md`.
4. Do not replace structured field/cell operations with ad hoc string parsing inside the generator.
5. Use constants or config values for grid dimensions when touching generic Sudoku logic.

## Testing

1. Add or update tests for puzzle creation, serialization, navigation, scoring return shapes, candidate calculation, and solver-backed uniqueness behavior.
2. Use deterministic fixtures when asserting exact fields. Avoid brittle tests that depend on random generation order.
3. After generator changes, run:

```bash
bunx --no-install turbo run test typecheck --filter=@suuudokuuu/generator
```

Run the root validation sequence before finishing.
