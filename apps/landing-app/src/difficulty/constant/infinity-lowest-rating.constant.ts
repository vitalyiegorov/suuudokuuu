import { INFINITY_CORPUS_PUZZLES } from "./infinity-corpus-puzzles.constant.ts";

export const INFINITY_LOWEST_RATING = Math.min(
  ...INFINITY_CORPUS_PUZZLES.map((entry) => entry.rating),
);
