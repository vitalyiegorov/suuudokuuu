import type { HintLevelEnum } from '../../step-script/enums/hint-level.enum';
import type { StepScriptInterface } from '../../step-script/interfaces/step-script.interface';
import type { FieldCandidatesType } from '../types/field-candidates.type';
import type { FieldInputModeType } from '../types/field-input-mode.type';
import type { FieldCellStateInterface } from './field-cell-state.interface';
import type { CellInterface, DifficultyEnum, FieldInterface } from '@suuudokuuu/generator';

export interface FieldSnapshotInterface {
    field: FieldInterface;
    readonly cellStates: readonly (readonly FieldCellStateInterface[])[];
    difficulty: DifficultyEnum;
    sudokuString: string;
    selectedCell?: CellInterface;
    candidates: FieldCandidatesType;
    eliminatedCandidates: FieldCandidatesType;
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
    readonly hintEliminationStreak: number;
}
