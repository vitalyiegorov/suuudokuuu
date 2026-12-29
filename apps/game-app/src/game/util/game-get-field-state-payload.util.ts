import type { FieldEngine } from "@suuudokuuu/field-core";
import type { CurrentRunType } from "@suuudokuuu/progress";

export const gameGetFieldStatePayload = (
  engine: FieldEngine,
): Pick<CurrentRunType, "candidates" | "cellMarks" | "eliminatedCandidates" | "sudokuString"> => {
  const { sudokuString, candidates, cellMarks, eliminatedCandidates } = engine.serialize();

  return { sudokuString, candidates, cellMarks, eliminatedCandidates };
};
