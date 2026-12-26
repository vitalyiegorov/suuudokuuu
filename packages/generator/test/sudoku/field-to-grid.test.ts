import { describe, expect, it } from 'bun:test';

import { GRID_BLANK_VALUE, GRID_SIZE } from '@suuudokuuu/solver-core';

import { SerializableSudoku } from '../../src/sudoku/class/serializable-sudoku.class.ts';
import { defaultSudokuConfig } from '../../src/sudoku/constant/default-sudoku-config.constant.ts';
import { createEmptyField } from '../../src/sudoku/util/create-empty-field.util.ts';
import { fieldToGrid } from '../../src/sudoku/util/field-to-grid.util.ts';
import { getFieldCell } from '../../src/sudoku/util/get-field-cell.util.ts';

describe('fieldToGrid', () => {
    it('normalizes a configured blank marker to the solver blank value', () => {
        const field = createEmptyField({ ...defaultSudokuConfig, blankCellValue: -1 });
        getFieldCell(field, { x: 1, y: 0 }).value = 4;
        expect(fieldToGrid(field, -1)[0]).toBe(GRID_BLANK_VALUE);
        expect(fieldToGrid(field, -1)[1]).toBe(4);
    });

    it('rejects a field smaller than the solver grid', () => {
        expect(() => fieldToGrid(createEmptyField({ ...defaultSudokuConfig, fieldSize: 4 }))).toThrow(RangeError);
    });

    it('maps a field to a flat row-major grid, preserving blanks and given values', () => {
        const testFieldsString = '...469123469123875123875469784596...596231784231784596658947312947312658312658...';
        const sudoku = SerializableSudoku.fromString(testFieldsString, defaultSudokuConfig);

        const grid = fieldToGrid(sudoku.Field);

        expect(grid[0 * GRID_SIZE + 0]).toBe(defaultSudokuConfig.blankCellValue);
        expect(grid[0 * GRID_SIZE + 3]).toBe(4);
    });
});
