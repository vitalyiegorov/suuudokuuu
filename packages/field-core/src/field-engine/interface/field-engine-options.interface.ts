import type { FieldCandidatesType } from "../../@generic/type/field-candidates.type.ts";
import type { FieldCellMarksType } from "../type/field-cell-marks.type.ts";
import type { FieldInputModeType } from "../type/field-input-mode.type.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";

export interface FieldEngineOptionsInterface {
  sudokuString: string;
  readonly solutionString?: string;
  readonly originalPuzzleString?: string;
  difficulty: DifficultyEnum;
  candidates?: FieldCandidatesType;
  eliminatedCandidates?: FieldCandidatesType;
  readonly cellMarks?: FieldCellMarksType;
  inputMode?: FieldInputModeType;
  showAutoCandidates?: boolean;
  mistakes?: number;
}
