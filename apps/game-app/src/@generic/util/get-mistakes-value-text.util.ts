import { RelaxedMaxMistakesConstant } from "@suuudokuuu/progress";

export const getMistakesValueText = (mistakes: number, maxMistakes: number): string =>
  maxMistakes >= RelaxedMaxMistakesConstant ? String(mistakes) : `${mistakes}/${maxMistakes}`;
