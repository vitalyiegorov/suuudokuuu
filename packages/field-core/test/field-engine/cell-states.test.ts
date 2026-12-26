import { describe, expect, it } from 'bun:test';

import { DifficultyEnum, getFieldCell } from '@suuudokuuu/generator';
import { assert } from 'chai';

import { isDefined } from '@rnw-community/shared';

import { FieldEngine } from '../../src/field-engine/class/field-engine.class';
import { findStepScript } from '../../src/step-script/util/find-step-script.util';

import type { FieldCellStateInterface } from '../../src/field-engine/interface/field-cell-state.interface';

const sudokuString = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79';

const createEngine = (): FieldEngine => new FieldEngine({ sudokuString, difficulty: DifficultyEnum.Newbie });
const getStates = (engine: FieldEngine): FieldCellStateInterface[] => engine.getSnapshot().cellStates.flat();

describe('FieldEngine cell states', () => {
    it('replaces only the cells whose look changes when the selection moves', () => {
        const engine = createEngine();
        const { field } = engine.getSnapshot();

        engine.selectCell(getFieldCell(field, { x: 2, y: 0 }));
        const previousStates = getStates(engine);

        engine.selectCell(getFieldCell(field, { x: 3, y: 0 }));
        const changedCells = getStates(engine)
            .filter((state, index) => state !== previousStates[index])
            .map(state => state.content.cell);

        expect(changedCells.length).toBeGreaterThan(0);
        expect(
            changedCells.every(
                cell => cell.x === 2 || cell.x === 3 || cell.y < 3 || cell.group === getFieldCell(field, { x: 2, y: 0 }).group
            )
        ).toBe(true);
        expect(getStates(engine)[3]?.content.isActive).toBe(true);
        expect(getStates(engine)[2]?.content.isActive).toBe(false);
    });

    it('keeps the content of a cell that only gains or loses its highlight', () => {
        const engine = createEngine();
        const { field } = engine.getSnapshot();
        const [, , , , previousState] = getStates(engine);

        engine.selectCell(getFieldCell(field, { x: 2, y: 0 }));
        const [, , , , highlightedState] = getStates(engine);

        assert(isDefined(previousState) && isDefined(highlightedState));
        expect(highlightedState).not.toBe(previousState);
        expect(highlightedState.isHighlighted).toBe(true);
        expect(highlightedState.content).toBe(previousState.content);
    });

    it('marks the hint region, then the pattern, then the hint digit, and clears them with the script', () => {
        const engine = createEngine();
        const script = findStepScript(engine.Sudoku);

        if (script === null) {
            throw new Error('expected a hint');
        }

        engine.startStepScript(script);
        expect(getStates(engine).some(state => state.isHintCell)).toBe(true);
        expect(getStates(engine).some(state => state.hintValue !== undefined)).toBe(false);

        engine.hintSkipToEnd();
        const targetState = getStates(engine).find(state => state.isTargetCell);

        expect(targetState?.hintValue).toBe(targetState && engine.Sudoku.getCorrectValue(targetState.content.cell));
        expect(targetState?.shouldShowCandidates).toBe(false);

        engine.stopStepScript();
        expect(getStates(engine).some(state => state.isHintCell || state.isTargetCell)).toBe(false);
    });
});
