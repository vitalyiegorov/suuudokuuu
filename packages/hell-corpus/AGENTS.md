# Hell Corpus Package

Pure TypeScript package with the bundled Hell and Infinity puzzles. `@suuudokuuu/puzzle-forge` takes the boards of both tiers from here, and the landing site reads the corpus facts it publishes.

Read the root `AGENTS.md` first. Every engineering rule there applies here.

## Structure

One module, `src/corpus`:

- `constant/hell-corpus.constant.ts` and `constant/infinity-corpus.constant.ts` are generated: the packed records of one corpus and the bytes per record. Their `*-corpus-size.constant.ts` siblings hold the record count as a plain number, so a page that shows a count does not bundle the records. Never edit the four by hand.
- `util/get-*` reads one record by index, unchanged. `util/pick-*` draws one at random and returns a disguised copy: rows, columns, bands and digits are permuted and the grid may be transposed. The solution stays unique and the copy carries the stored rating.
- `scripts/` builds the generated files.

## Record Format

A record is base64 text of a fixed length per corpus, so record `n` is a slice and only that slice is decoded.

| Bytes                        | Content                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 11                           | One bit per cell, set where a digit is given                                                                                   |
| 14 for Hell, 12 for Infinity | The given digits in cell order, two per byte, the first in the low half; zero where a puzzle has fewer givens than the maximum |
| 1                            | Rating times ten in the low seven bits, and the ceiling flag in the high bit                                                   |

`scripts/shared/record-packing.mjs` writes this format and `decode-hell-corpus-record.util.ts` reads it. Change both together, and rebuild both corpora.

## Rules

1. A stored rating is final. Hell ratings come from `@suuudokuuu/rating` at build time, and Infinity ratings are published ones that our rater cannot reproduce.
2. A Hell puzzle has 17 to 28 givens, one solution, and needs a forcing chain without hitting the rating ceiling. An Infinity puzzle has at most 23 givens, one solution, and a published rating of 10.0 or more. Neither can be solved with singles alone. The build scripts enforce this, and `hell-corpus-integrity.test.ts` checks a sample of the bundled Hell puzzles again.
3. The Infinity puzzles and their sources live in `scripts/infinity-corpus-source.json`. Add or fix one there, then run the build.

## Commands

```bash
bun run test --filter=@suuudokuuu/hell-corpus
bun run --cwd packages/hell-corpus build:infinity-corpus
bun run --cwd packages/hell-corpus build:corpus --source <17-clue catalog> --source <top1465 catalog>
```

`build:corpus` run without arguments prints where to download the two catalogs. It rates every candidate, so it uses all cores.
