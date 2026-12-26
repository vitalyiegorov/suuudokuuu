import { describe, expect, it } from 'bun:test';

import { it as effectIt } from '@effect/vitest';
import { DifficultyEnum, getFieldCell } from '@suuudokuuu/generator';
import { assert } from 'chai';
import * as Effect from 'effect/Effect';

import { FieldEngine } from '../../src/field-engine/class/field-engine.class';
import { findStepScript } from '../../src/step-script/util/find-step-script.util';

const sudokuString = '.3.678912672195348198342567.59761423426853791713924856961537284287419635345286179';

describe('FieldEngine history invariants', () => {
    effectIt.effect.each(['.', '0'])('erases a resumed entry over a %s blank and preserves givens, notes, and undo history', blank =>
        Effect.sync(() => {
            const engine = new FieldEngine({
                sudokuString: `5${sudokuString.slice(1)}`,
                originalPuzzleString: sudokuString.replaceAll('.', blank),
                difficulty: DifficultyEnum.Newbie,
                candidates: { '0-2': [4] },
                eliminatedCandidates: { '2-7': [6] }
            });
            const placed = getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 });
            const given = getFieldCell(engine.getSnapshot().field, { x: 1, y: 0 });

            assert.isTrue(engine.canEraseValue(placed));
            assert.isFalse(engine.canEraseValue(given));
            engine.eraseValue(given);
            assert.isFalse(engine.getSnapshot().canUndo);
            engine.selectCell(placed);
            engine.eraseValue(placed);
            assert.strictEqual(engine.getSnapshot().sudokuString, sudokuString);
            const cleared = getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 });
            assert.strictEqual(engine.getSnapshot().selectedCell?.value, 0);
            assert.isFalse(engine.canEraseValue(cleared));
            assert.deepEqual(engine.getSnapshot().candidates, { '0-2': [4] });
            assert.deepEqual(engine.getSnapshot().eliminatedCandidates, {});
            assert.isTrue(engine.undo());
            const restored = getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 });
            assert.isTrue(engine.canEraseValue(restored));
            assert.strictEqual(engine.getSnapshot().selectedCell?.value, 5);
            assert.deepEqual(engine.getSnapshot().eliminatedCandidates, { '2-7': [6] });
            assert.isTrue(engine.redo());
            assert.strictEqual(engine.getSnapshot().sudokuString, sudokuString);
        })
    );

    it('ignores missing notes and preserves other notes when toggling with undo', () => {
        const engine = new FieldEngine({ sudokuString, difficulty: DifficultyEnum.Newbie });
        const cell = getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 });

        engine.removeCandidate(cell, 5);
        expect(engine.getSnapshot().candidates).toEqual({});
        expect(engine.getSnapshot().canUndo).toBe(false);
        engine.toggleCandidate(cell, 5);
        engine.toggleCandidate(cell, 3);
        engine.toggleCandidate(cell, 5);
        expect(engine.getSnapshot().candidates['0-0']).toEqual([3]);
        expect(engine.undo()).toBe(true);
        expect(engine.getSnapshot().candidates['0-0']).toEqual([5, 3]);
    });

    it('keeps mistakes when undoing and redoing a correct placement', () => {
        const engine = new FieldEngine({ sudokuString, difficulty: DifficultyEnum.Newbie });

        engine.placeValue(getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 }), 4);
        engine.placeValue(getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 }), 5);
        expect(engine.undo()).toBe(true);
        expect(engine.getSnapshot().mistakes).toBe(1);
        expect(getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 }).value).toBe(0);
        expect(engine.redo()).toBe(true);
        expect(engine.getSnapshot().mistakes).toBe(1);
        expect(getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 }).value).toBe(5);
    });

    it('redoes the placement of an applied hint without restarting its player', () => {
        const engine = new FieldEngine({ sudokuString, difficulty: DifficultyEnum.Newbie });
        const script = findStepScript(engine.Sudoku);

        expect(script).not.toBeNull();
        if (script === null) {
            return;
        }

        engine.startStepScript(script);
        engine.applyStepScript();
        const appliedString = engine.getSnapshot().sudokuString;

        expect(engine.undo()).toBe(true);
        expect(engine.getSnapshot().sudokuString).toBe(sudokuString);
        expect(engine.redo()).toBe(true);
        expect(engine.getSnapshot().sudokuString).toBe(appliedString);
        expect(engine.getSnapshot().stepScript).toBeNull();
    });

    it('preserves previously published grid and notes across subsequent mutations', () => {
        const engine = new FieldEngine({ sudokuString, difficulty: DifficultyEnum.Newbie });

        engine.toggleCandidate(getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 }), 5);
        const previousSnapshot = engine.getSnapshot();

        engine.placeValue(getFieldCell(previousSnapshot.field, { x: 0, y: 0 }), 5);
        engine.undo();
        engine.toggleCandidate(getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 }), 4);
        expect(previousSnapshot.sudokuString).toBe(sudokuString);
        expect(getFieldCell(previousSnapshot.field, { x: 0, y: 0 }).value).toBe(0);
        expect(previousSnapshot.candidates['0-0']).toEqual([5]);
        expect(engine.getSnapshot().candidates['0-0']).toEqual([5, 4]);
    });
});
