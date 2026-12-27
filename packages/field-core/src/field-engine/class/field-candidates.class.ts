import { getCellKey } from '@suuudokuuu/generator';

import { getCellCandidates } from '../util/get-cell-candidates.util.ts';

import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type.ts';
import type { StepScriptCandidateInterface } from '../../step-script/interface/step-script-candidate.interface.ts';
import type { FieldCandidateStateInterface } from '../interface/field-candidate-state.interface.ts';
import type { FieldEngineOptionsInterface } from '../interface/field-engine-options.interface.ts';
import type { FieldSnapshotInterface } from '../interface/field-snapshot.interface.ts';
import type { FieldInputModeType } from '../type/field-input-mode.type.ts';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

const withoutValue = (candidates: FieldCandidatesType, cell: CellInterface, value: number): FieldCandidatesType => {
    const cellKey = getCellKey(cell);
    const cellCandidates = candidates[cellKey] ?? [];

    return cellCandidates.includes(value)
        ? { ...candidates, [cellKey]: cellCandidates.filter(candidate => candidate !== value) }
        : candidates;
};

const withValue = (candidates: FieldCandidatesType, cell: CellInterface, value: number): FieldCandidatesType => {
    const cellKey = getCellKey(cell);
    const cellCandidates = candidates[cellKey] ?? [];

    return cellCandidates.includes(value) ? candidates : { ...candidates, [cellKey]: [...cellCandidates, value] };
};

const isPeerCell = (cell: CellInterface, placedCell: CellInterface): boolean =>
    cell.x === placedCell.x || cell.y === placedCell.y || cell.group === placedCell.group;

export class FieldCandidates {
    private state: FieldCandidateStateInterface;
    private inputMode: FieldInputModeType;
    private showAutoCandidates: boolean;

    constructor(options: FieldEngineOptionsInterface) {
        this.state = { candidates: options.candidates ?? {}, eliminatedCandidates: options.eliminatedCandidates ?? {} };
        this.inputMode = options.inputMode ?? 'normal';
        this.showAutoCandidates = options.showAutoCandidates ?? false;
    }

    get Snapshot(): Pick<FieldSnapshotInterface, 'candidates' | 'eliminatedCandidates' | 'inputMode' | 'showAutoCandidates'> {
        return { ...this.state, inputMode: this.inputMode, showAutoCandidates: this.showAutoCandidates };
    }

    get IsCandidateInput(): boolean {
        return this.inputMode === 'candidate';
    }

    captureState(): FieldCandidateStateInterface {
        return { candidates: { ...this.state.candidates }, eliminatedCandidates: { ...this.state.eliminatedCandidates } };
    }

    restore({ candidates, eliminatedCandidates }: FieldCandidateStateInterface): void {
        this.state = { candidates: { ...candidates }, eliminatedCandidates: { ...eliminatedCandidates } };
    }

    isChangedBy({ candidates, eliminatedCandidates }: FieldCandidateStateInterface): boolean {
        return candidates !== this.state.candidates || eliminatedCandidates !== this.state.eliminatedCandidates;
    }

    toggleInputMode(): void {
        this.inputMode = this.inputMode === 'normal' ? 'candidate' : 'normal';
        this.showAutoCandidates = this.inputMode === 'candidate' ? false : this.showAutoCandidates;
    }

    toggleShowAutoCandidates(): void {
        this.showAutoCandidates = !this.showAutoCandidates;
        this.inputMode = this.showAutoCandidates ? 'normal' : this.inputMode;
    }

    getCellCandidates(sudoku: Sudoku, cell: CellInterface): number[] {
        const cellKey = getCellKey(cell);

        return this.showAutoCandidates
            ? getCellCandidates(sudoku, cell, this.state.eliminatedCandidates[cellKey] ?? [])
            : (this.state.candidates[cellKey] ?? []);
    }

    toggleValue(cell: CellInterface, value: number): FieldCandidateStateInterface {
        const { candidates } = this.state;
        const remainingCandidates = withoutValue(candidates, cell, value);

        return { ...this.state, candidates: remainingCandidates === candidates ? withValue(candidates, cell, value) : remainingCandidates };
    }

    clearCell(cell: CellInterface): FieldCandidateStateInterface {
        const cellKey = getCellKey(cell);
        const hasCandidates = (this.state.candidates[cellKey] ?? []).length > 0;

        return hasCandidates ? { ...this.state, candidates: { ...this.state.candidates, [cellKey]: [] } } : this.state;
    }

    removeValue(cell: CellInterface, value: number): FieldCandidateStateInterface {
        const { candidates, eliminatedCandidates } = this.state;

        return this.showAutoCandidates
            ? { candidates, eliminatedCandidates: withValue(eliminatedCandidates, cell, value) }
            : { candidates: withoutValue(candidates, cell, value), eliminatedCandidates };
    }

    eliminate(eliminations: readonly StepScriptCandidateInterface[]): FieldCandidateStateInterface {
        let { candidates, eliminatedCandidates } = this.state;

        for (const { cell, value } of eliminations) {
            candidates = this.showAutoCandidates ? candidates : withoutValue(candidates, cell, value);
            eliminatedCandidates = withValue(eliminatedCandidates, cell, value);
        }

        return { candidates, eliminatedCandidates };
    }

    prunePeers(sudoku: Sudoku, placedCell: CellInterface): void {
        const candidates: FieldCandidatesType = { ...this.state.candidates, [getCellKey(placedCell)]: [] };

        for (const cell of sudoku.Field.flat()) {
            if (sudoku.isBlankCell(cell) && isPeerCell(cell, placedCell)) {
                const possibleCandidates = sudoku.getCellCandidates(cell);
                const cellKey = getCellKey(cell);

                candidates[cellKey] = (candidates[cellKey] ?? []).filter(candidate => possibleCandidates.includes(candidate));
            }
        }

        this.state = { ...this.state, candidates };
    }
}
