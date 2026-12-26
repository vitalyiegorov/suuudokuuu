import { describe, expect, it } from 'bun:test';

import { getFieldCell, Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { createCandidateContextFromMap } from './util/create-candidate-context-from-map.util';

const { Field: blankField } = Sudoku.fromString(
    '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
    defaultSudokuConfig
);

describe('createCandidateContextFromMap', () => {
    it('creates a candidate context from row and column candidate entries', () => {
        expect.assertions(2);

        const context = createCandidateContextFromMap([0, 1, [2, 3]], [4, 5, [6]]);

        expect(context.getCandidates(getFieldCell(blankField, { x: 1, y: 0 }))).toEqual([2, 3]);
        expect(context.getCandidates(getFieldCell(blankField, { x: 5, y: 4 }))).toEqual([6]);
    });
});
