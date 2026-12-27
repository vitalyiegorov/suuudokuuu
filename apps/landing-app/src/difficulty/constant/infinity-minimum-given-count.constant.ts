import { countClues } from "../../puzzle/util/count-clues.util.ts";

import { INFINITY_CORPUS_PUZZLES } from "./infinity-corpus-puzzles.constant.ts";

export const INFINITY_MINIMUM_GIVEN_COUNT = Math.min(
  ...INFINITY_CORPUS_PUZZLES.map((entry) => countClues(entry.puzzle)),
);
