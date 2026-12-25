# Solver Core Package

The contract every machine solver implements, the grid constants and helpers the other packages share, and the checks a solver must pass.

Read the root `AGENTS.md` first. Every engineering rule there applies here.

## Structure

- `src/solver`: `SolverInterface`, the grid constants, parsing and formatting of an 81-digit grid string, the complete-grid check, and the seeded random generator.
- `src/conformance`: the `./testing` entry point, for tests only. `collectSolverConformanceFailures` runs a solver over fixed cases, and `collectSolverDisagreements` compares two solvers on seeded random grids. Both return messages, and an empty list means the solver passed.

## Rules

1. A grid is a `Uint8Array` of 81 cells in row order, and 0 is a blank cell. A solver never changes the grid it is given.
2. `countSolutions` stops at its limit, so a caller that only needs to know whether a puzzle is unique passes `UNIQUENESS_COUNT_LIMIT`.
3. `createSeededRandom` gives the same sequence for a seed forever: daily puzzles and seeded tests depend on it.
4. A new solver gets its own package and passes both conformance checks in its tests.

## Commands

```bash
bun run test --filter=@suuudokuuu/solver-core
```
