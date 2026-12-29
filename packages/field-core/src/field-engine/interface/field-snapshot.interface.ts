import type { FieldCandidatesType } from "../../@generic/type/field-candidates.type.ts";
import type { HintLevelEnum } from "../../step-script/enum/hint-level.enum.ts";
import type { StepScriptInterface } from "../../step-script/interface/step-script.interface.ts";
import type { FieldCellMarksType } from "../type/field-cell-marks.type.ts";
import type { FieldInputModeType } from "../type/field-input-mode.type.ts";
import type { FieldCellStateInterface } from "./field-cell-state.interface.ts";
import type {
  CellInterface,
  CellMarkEnum,
  DifficultyEnum,
  FieldInterface,
} from "@suuudokuuu/generator";

export interface FieldSnapshotInterface {
  field: FieldInterface;
  readonly cellStates: readonly (readonly FieldCellStateInterface[])[];
  difficulty: DifficultyEnum;
  sudokuString: string;
  selectedCell?: CellInterface;
  candidates: FieldCandidatesType;
  eliminatedCandidates: FieldCandidatesType;
  readonly cellMarks: FieldCellMarksType;
  readonly isMarkMode: boolean;
  readonly activeMark: CellMarkEnum;
  inputMode: FieldInputModeType;
  showAutoCandidates: boolean;
  mistakes: number;
  isWon: boolean;
  canUndo: boolean;
  canRedo: boolean;
  stepScript: StepScriptInterface | null;
  stepIndex: number;
  readonly hintLevel: HintLevelEnum;
  readonly revealedImplicationCount: number;
  readonly hintPageIndex: number;
  readonly hintPageCount: number;
  readonly isNextPageCharged: boolean;
  readonly chargedHintLevelCount: number;
  readonly hintEliminationStreak: number;
}
