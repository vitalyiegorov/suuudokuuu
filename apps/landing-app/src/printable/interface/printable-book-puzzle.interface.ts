import type { DifficultyEnum } from "@suuudokuuu/generator";

export interface PrintableBookPuzzleInterface {
  readonly difficulty: DifficultyEnum;
  readonly givens: string;
}
