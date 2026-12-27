import { INFINITY_CORPUS_PUZZLES } from "./infinity-corpus-puzzles.constant.ts";

export const INFINITY_HIGHEST_RATING = Math.max(
  ...INFINITY_CORPUS_PUZZLES.map((entry) => entry.rating),
);
