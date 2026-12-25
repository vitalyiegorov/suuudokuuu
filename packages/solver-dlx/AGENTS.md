# Solver DLX Package

A Sudoku solver that uses Dancing Links, Knuth's Algorithm X for exact cover. It is the independent second opinion: the `solver-bitmask` tests, the corpus builds and the website's solver page check the solution count against it. The game does not load it.

Read the root `AGENTS.md` first. Every engineering rule there applies here.

One module, `src/dlx`: `DLXSolver` builds the 324 constraint columns and searches them, and `DLXNode` and `DLXColumnNode` are the linked cells of that matrix.

Keep it simple rather than fast, and never share solving code with `solver-bitmask`, or a common bug would hide in both.

```bash
bun run test --filter=@suuudokuuu/solver-dlx
```
