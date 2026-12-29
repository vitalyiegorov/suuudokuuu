import type { FieldCandidatesType } from "../../@generic/type/field-candidates.type.ts";
import type { FieldCellMarksType } from "../type/field-cell-marks.type.ts";

export interface FieldHistoryStateInterface {
  sudokuString: string;
  candidates: FieldCandidatesType;
  eliminatedCandidates: FieldCandidatesType;
  readonly cellMarks: FieldCellMarksType;
  hintEliminationStreak: number;
}
