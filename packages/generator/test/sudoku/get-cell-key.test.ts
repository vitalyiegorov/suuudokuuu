import { describe, expect, it } from 'bun:test';

import { getCellKey } from '../../src/sudoku/util/get-cell-key.util.ts';

describe('getCellKey', () => {
    it('keys a cell by row then column', () => {
        expect(getCellKey({ x: 8, y: 2 })).toBe('2-8');
    });
});
