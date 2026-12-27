import { describe, expect, it } from 'bun:test';

import { getFieldCell } from '@suuudokuuu/generator';

import { BLANK_FIELD } from './constant/blank-field.constant.ts';
import { createCandidateContextFromMap } from './util/create-candidate-context-from-map.util.ts';

describe('createCandidateContextFromMap', () => {
    it('creates a candidate context from row and column candidate entries', () => {
        expect.assertions(2);

        const context = createCandidateContextFromMap([0, 1, [2, 3]], [4, 5, [6]]);

        expect(context.getCandidates(getFieldCell(BLANK_FIELD, { x: 1, y: 0 }))).toEqual([2, 3]);
        expect(context.getCandidates(getFieldCell(BLANK_FIELD, { x: 5, y: 4 }))).toEqual([6]);
    });
});
