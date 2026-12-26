# Solver Bitmask Package

The solver the game uses. `@suuudokuuu/generator` calls it for every uniqueness check while it removes digits from a new board, so its speed decides how long a player waits.

Read the root `AGENTS.md` first. Every engineering rule there applies here.

## Structure

One module, `src/bitmask`:

- `BitmaskSolver` searches: it fills singles, then guesses in the blank cell with the fewest candidates.
- `BitmaskGridState` holds the digits used per row, column and box as bit masks, fills singles, and undoes its steps through a trail instead of copying the grid.

## Rules

1. The masks are typed arrays that live as long as the solver, and the hot loops create no objects. Measure before and after any change there. A checked typed-array read is expensive on Hermes, so the solver packs what it reads together: the row, column and box of a cell are one number with five bits each, and `admittedOnceAndTwice` holds the digits admitted once in its low nine bits and those admitted twice in the next nine.
2. `assignNakedSingles` does two jobs in one pass on purpose, which is why it is exempt from `max-statements`.
3. The differential test compares the solver with `@suuudokuuu/solver-dlx` on 2,000 seeded grids. Keep it.

## Commands

```bash
bun run test --filter=@suuudokuuu/solver-bitmask
```
