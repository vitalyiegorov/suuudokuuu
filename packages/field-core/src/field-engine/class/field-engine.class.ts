import { emptyScoredCells, getCellKey } from '@suuudokuuu/generator';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { HintLevelEnum } from '../../step-script/enum/hint-level.enum';
import { StepScriptStepKindEnum } from '../../step-script/enum/step-script-step-kind.enum';
import { addFieldCellStates } from '../util/add-field-cell-states.util';
import { cloneCandidateState } from '../util/clone-candidate-state.util';
import { getCandidateStateWithEliminations } from '../util/get-candidate-state-with-eliminations.util';
import { getCandidateStateWithoutValue } from '../util/get-candidate-state-without-value.util';
import { getCellCandidates } from '../util/get-cell-candidates.util';
import { getToggledCandidates } from '../util/get-toggled-candidates.util';
import { pruneCandidates } from '../util/prune-candidates.util';

import { FieldGrid } from './field-grid.class';
import { FieldHintPages } from './field-hint-pages.class';
import { FieldHistory } from './field-history.class';
import { FieldStore } from './field-store.class';

import type { StepScriptInterface } from '../../step-script/interface/step-script.interface';
import type { FieldCandidateStateInterface } from '../interface/field-candidate-state.interface';
import type { FieldEngineOptionsInterface } from '../interface/field-engine-options.interface';
import type { FieldHistoryStateInterface } from '../interface/field-history-state.interface';
import type { FieldMoveResultInterface } from '../interface/field-move-result.interface';
import type { FieldSnapshotInterface } from '../interface/field-snapshot.interface';
import type { SerializedFieldStateInterface } from '../interface/serialized-field-state.interface';
import type { FieldDirectionType } from '../type/field-direction.type';
import type { FieldInputModeType } from '../type/field-input-mode.type';
import type { CellInterface, DifficultyEnum, Sudoku } from '@suuudokuuu/generator';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

export class FieldEngine extends FieldStore {
    private readonly difficulty: DifficultyEnum;
    private readonly grid: FieldGrid;
    private readonly history = new FieldHistory();
    private readonly hintPages = new FieldHintPages();
    private candidateState: FieldCandidateStateInterface;
    private inputMode: FieldInputModeType;
    private showAutoCandidates: boolean;
    private mistakes: number;
    private stepScript: StepScriptInterface | null = null;
    private hintEliminationStreak = 0;

    constructor(options: FieldEngineOptionsInterface) {
        super();
        this.difficulty = options.difficulty;
        this.grid = new FieldGrid(options);
        this.candidateState = { candidates: options.candidates ?? {}, eliminatedCandidates: options.eliminatedCandidates ?? {} };
        this.inputMode = options.inputMode ?? 'normal';
        this.showAutoCandidates = options.showAutoCandidates ?? false;
        this.mistakes = options.mistakes ?? 0;
    }
    get Sudoku(): Sudoku {
        return this.grid.Sudoku;
    }

    serialize(): SerializedFieldStateInterface {
        return {
            sudokuString: this.grid.Sudoku.toString(),
            difficulty: this.difficulty,
            ...cloneCandidateState(this.candidateState),
            inputMode: this.inputMode,
            showAutoCandidates: this.showAutoCandidates,
            mistakes: this.mistakes
        };
    }

    selectCell(cell?: CellInterface): void {
        this.grid.selectCell(cell);
        this.publish();
    }

    moveSelection(direction: FieldDirectionType): void {
        this.grid.moveSelection(direction);
        this.publish();
    }

    toggleInputMode(): void {
        this.inputMode = this.inputMode === 'normal' ? 'candidate' : 'normal';
        this.showAutoCandidates = this.inputMode === 'candidate' ? false : this.showAutoCandidates;
        this.publish();
    }

    toggleShowAutoCandidates(): void {
        this.showAutoCandidates = !this.showAutoCandidates;
        this.inputMode = this.showAutoCandidates ? 'normal' : this.inputMode;
        this.publish();
    }

    getCellCandidates(cell: CellInterface): number[] {
        return getCellCandidates(this.grid.Sudoku, this.candidateState, this.showAutoCandidates, cell);
    }

    inputValue(value: number): FieldMoveResultInterface | null {
        const { SelectedCell: selectedCell } = this.grid;
        if (!this.grid.Sudoku.isBlankCell(selectedCell)) {
            return null;
        }

        if (this.inputMode === 'candidate') {
            this.toggleCandidate(selectedCell, value);

            return null;
        }

        return this.placeValue(selectedCell, value);
    }

    placeValue(cell: CellInterface, value: number, hintTechnique?: SolutionTechniqueEnum): FieldMoveResultInterface | null {
        if (!this.grid.Sudoku.isBlankCell(cell)) {
            return null;
        }
        const targetCell = { ...cell, value };

        return this.grid.Sudoku.isCorrectValue(targetCell)
            ? this.registerPlacement(targetCell, hintTechnique)
            : this.registerMistake(targetCell);
    }

    toggleCandidate(cell: CellInterface, value: number): void {
        const candidates = getToggledCandidates(this.candidateState.candidates, cell, value);
        this.commitCandidateState({ ...this.candidateState, candidates });
    }

    clearCandidates(cell: CellInterface): void {
        const cellKey = getCellKey(cell);
        if (isNotEmptyArray(this.candidateState.candidates[cellKey])) {
            this.commitCandidateState({ ...this.candidateState, candidates: { ...this.candidateState.candidates, [cellKey]: [] } });
        }
    }

    readonly canEraseValue = (cell: CellInterface): boolean => this.grid.getEraseIndex(cell) >= 0;

    eraseValue(cell: CellInterface): void {
        const sudokuString = this.grid.getErasedGrid(cell);
        if (isDefined(sudokuString)) {
            const previous = this.captureState();
            const next = { ...previous, sudokuString, eliminatedCandidates: {}, hintEliminationStreak: 0 };
            this.history.push({ previous, next });
            this.restoreState(next);
        }
    }

    removeCandidate(cell: CellInterface, value: number): void {
        const nextState = getCandidateStateWithoutValue(this.candidateState, cell, value, this.showAutoCandidates);
        if (isDefined(nextState)) {
            this.commitCandidateState(nextState);
        }
    }
    undo(): boolean {
        return this.restoreState(this.history.undo());
    }
    redo(): boolean {
        return this.restoreState(this.history.redo());
    }

    startStepScript(script: StepScriptInterface, hintLevel = HintLevelEnum.WALKTHROUGH): void {
        this.stepScript = script;
        this.hintPages.start(script, hintLevel);
        this.grid.selectCell();
        this.publish();
    }

    hintNext(): boolean {
        return this.showHintPage(this.hintPages.PageIndex + 1) > 0;
    }

    hintBack(): void {
        this.showHintPage(this.hintPages.PageIndex - 1);
    }

    hintSkipToEnd(): number {
        return Math.max(this.showHintPage(this.hintPages.PageCount - 1), 0);
    }

    stepScriptNext(): boolean {
        return this.showHintPage(this.hintPages.findNextStepPageIndex()) >= 0;
    }

    stepScriptBack(): boolean {
        return this.showHintPage(this.hintPages.findPreviousStepPageIndex()) >= 0;
    }

    stepScriptReset(): boolean {
        return this.showHintPage(this.hintPages.findLevelPageIndex()) >= 0;
    }

    applyStepScript(): void {
        const script = this.stepScript;
        if (!isDefined(script)) {
            return;
        }

        const nextState = getCandidateStateWithEliminations(this.candidateState, script.eliminations, this.showAutoCandidates);
        const { placement } = script;
        const placementTechnique =
            script.steps.findLast(step => isDefined(step.narration.placement))?.narration.technique ?? script.technique;
        const strikeSteps = isDefined(placement) ? [] : script.steps.filter(step => step.kind === StepScriptStepKindEnum.StrikeCandidates);

        if (nextState !== this.candidateState) {
            this.commitCandidateState(nextState, this.hintEliminationStreak + strikeSteps.length);
        }

        if (isDefined(placement)) {
            this.placeValue(placement.cell, placement.value, placementTechnique);
        }

        this.stopStepScript();
    }

    stopStepScript(): void {
        if (isDefined(this.stepScript)) {
            this.stepScript = null;
            this.hintPages.clear();
            this.publish();
        }
    }

    protected override createSnapshot(previousStates: FieldSnapshotInterface['cellStates']): FieldSnapshotInterface {
        return addFieldCellStates(this.grid.Sudoku, previousStates, {
            ...this.grid.Snapshot,
            difficulty: this.difficulty,
            ...this.candidateState,
            inputMode: this.inputMode,
            showAutoCandidates: this.showAutoCandidates,
            mistakes: this.mistakes,
            canUndo: this.history.CanUndo,
            canRedo: this.history.CanRedo,
            stepScript: this.stepScript,
            ...this.hintPages.Snapshot,
            hintEliminationStreak: this.hintEliminationStreak
        });
    }

    private showHintPage(pageIndex: number): number {
        const revealedLevelCount = this.hintPages.showPage(pageIndex);
        if (revealedLevelCount >= 0) {
            this.publish();
        }

        return revealedLevelCount;
    }

    private registerPlacement(cell: CellInterface, hintTechnique?: SolutionTechniqueEnum): FieldMoveResultInterface {
        const previousState = this.captureState();
        const scoredCells = this.grid.Sudoku.setCellValue(cell);
        const candidates = pruneCandidates(this.grid.Sudoku, this.candidateState.candidates, cell);
        this.candidateState = { ...this.candidateState, candidates };
        this.grid.selectCell({ ...cell });
        this.hintEliminationStreak = 0;
        this.history.push({ previous: previousState, next: this.captureState() });
        const result: FieldMoveResultInterface = { cell, isCorrect: true, scoredCells, ...(isDefined(hintTechnique) && { hintTechnique }) };

        this.publish();
        this.events.emit('moveApplied', result);
        if (scoredCells.isWon) {
            this.events.emit('completed', scoredCells);
        }

        return result;
    }

    private registerMistake(cell: CellInterface): FieldMoveResultInterface {
        this.mistakes += 1;
        const result: FieldMoveResultInterface = { cell, isCorrect: false, scoredCells: { ...emptyScoredCells } };
        this.publish();
        this.events.emit('mistake', { cell, mistakes: this.mistakes });

        return result;
    }

    private commitCandidateState(nextState: FieldCandidateStateInterface, hintEliminationStreak = this.hintEliminationStreak): void {
        const previousState = this.captureState();
        this.candidateState = nextState;
        this.hintEliminationStreak = hintEliminationStreak;
        this.history.push({ previous: previousState, next: this.captureState() });
        this.publish();
    }

    private captureState(): FieldHistoryStateInterface {
        const { hintEliminationStreak } = this;

        return { sudokuString: this.grid.Sudoku.toString(), ...cloneCandidateState(this.candidateState), hintEliminationStreak };
    }

    private restoreState(state: FieldHistoryStateInterface | null): boolean {
        if (!isDefined(state)) {
            return false;
        }
        this.grid.restore(state.sudokuString);
        this.candidateState = cloneCandidateState(state);
        this.hintEliminationStreak = state.hintEliminationStreak;
        this.publish();

        return true;
    }
}
