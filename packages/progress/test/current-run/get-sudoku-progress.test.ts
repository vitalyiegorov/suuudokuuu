import { describe, expect, it } from 'bun:test';

import { TimelineEventKindEnum } from '@suuudokuuu/encoder';

import { getSudokuProgress } from '../../src/current-run/util/get-sudoku-progress.util.ts';

const givensMask = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79';
const blankCellCount = 51;

describe('getSudokuProgress', () => {
    it('should start at zero because givens are not progress', () => {
        expect.assertions(1);

        expect(getSudokuProgress({ sudokuString: givensMask, timelineEvents: [] })).toStrictEqual({
            filledCells: 0,
            percent: 0,
            totalCells: blankCellCount
        });
    });

    it('should count only the digits the player placed', () => {
        expect.assertions(1);

        expect(
            getSudokuProgress({
                sudokuString: givensMask.replace('53..', '534.'),
                timelineEvents: [{ kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 10 }]
            })
        ).toStrictEqual({ filledCells: 1, percent: 2, totalCells: blankCellCount });
    });
});
