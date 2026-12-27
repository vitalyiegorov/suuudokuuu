import { countClues } from "../../puzzle/util/count-clues.util.ts";

import { INFINITY_CORPUS_PUZZLES } from "./infinity-corpus-puzzles.constant.ts";

export const INFINITY_MAXIMUM_GIVEN_COUNT = Math.max(
  ...INFINITY_CORPUS_PUZZLES.map((entry) => countClues(entry.puzzle)),
);
