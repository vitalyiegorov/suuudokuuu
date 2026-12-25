import { describe, expect, it } from 'bun:test';

import { GRID_CELL_COUNT, parseGridString } from '@suuudokuuu/solver-core';
import { collectSolverConformanceFailures } from '@suuudokuuu/solver-core/testing';

import { BitmaskSolver } from '../../src/bitmask/class/bitmask-solver.class';

const TWENTY_TWO_GIVEN_BLANK_CELL_COUNT = 59;
const NAKED_SINGLE_CONTRADICTION_FILLED_ROWS = '123456780000000009';
const NAKED_SINGLE_CONTRADICTION_TRAILING_BLANKS = '0'.repeat(GRID_CELL_COUNT - NAKED_SINGLE_CONTRADICTION_FILLED_ROWS.length);
const NAKED_SINGLE_CONTRADICTION = `${NAKED_SINGLE_CONTRADICTION_FILLED_ROWS}${NAKED_SINGLE_CONTRADICTION_TRAILING_BLANKS}`;
const UNIQUE_PUZZLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';

describe('BitmaskSolver', () => {
    it('passes the shared solver conformance cases', () => {
        expect(collectSolverConformanceFailures(new BitmaskSolver())).toEqual([]);
    });

    it('returns zero and null for a grid where a blank cell is left with no candidates', () => {
        const solver = new BitmaskSolver();
        const grid = parseGridString(NAKED_SINGLE_CONTRADICTION);

        expect(solver.countSolutions(grid, 2)).toBe(0);
        expect(solver.solve(grid)).toBeNull();
    });

    it('finds two solutions for a grid with only its final 22 cells given', () => {
        const grid = parseGridString(`${'0'.repeat(TWENTY_TWO_GIVEN_BLANK_CELL_COUNT)}5268856129743274836159`);

        expect(new BitmaskSolver().countSolutions(grid, 2)).toBe(2);
    });

    it('finds another solution without a digit exactly when emptying its cell allows one', () => {
        const solver = new BitmaskSolver();
        const puzzle = UNIQUE_PUZZLE.split('');
        const emptiedGrids = puzzle
            .map((digit, cell) => ({ cell, digit: Number(digit), grid: parseGridString(puzzle.with(cell, '0').join('')) }))
            .filter(({ digit }) => digit > 0);

        expect(emptiedGrids.map(({ cell, digit, grid }) => solver.hasSolutionWithout(grid, cell, digit))).toEqual(
            emptiedGrids.map(({ grid }) => solver.countSolutions(grid, 2) > 1)
        );
        expect(solver.hasSolutionWithout(parseGridString(NAKED_SINGLE_CONTRADICTION), GRID_CELL_COUNT - 1, 1)).toBe(false);
    });
});
