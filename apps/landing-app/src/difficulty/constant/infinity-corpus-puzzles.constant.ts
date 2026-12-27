import { getInfinityCorpusPuzzle, infinityCorpusSize } from "@suuudokuuu/hell-corpus";

import type { InfinityPuzzleInterface } from "@suuudokuuu/hell-corpus";

export const INFINITY_CORPUS_PUZZLES: InfinityPuzzleInterface[] = Array.from(
  { length: infinityCorpusSize },
  (_, index) => getInfinityCorpusPuzzle(index),
);
