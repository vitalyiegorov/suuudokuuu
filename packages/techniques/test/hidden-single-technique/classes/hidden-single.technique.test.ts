import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { CandidateContext } from '../../../src/@generic/classes/candidate-context/candidate-context';
import { SolutionTechniqueEnum } from '../../../src/@generic/enums/solution-technique.enum';
import { HiddenSingleTechnique } from '../../../src/hidden-single-technique/classes/hidden-single.technique';
import { expectTechniqueResults } from '../../@generic/test-utils/expect-technique-results.spec.util';

describe('HiddenSingleTechnique', () => {
    it('finds a value that only one cell can hold in a unit', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '.3.678912',
            '672.95348',
            '1983425.7',
            '8597.142.',
            '.268537.1',
            '7.3924856',
            '961537284',
            '287419635',
            '34.286179'
        );
        const context = CandidateContext.fromSudoku(sudoku);

        expectTechniqueResults(context, new HiddenSingleTechnique().find(context), [
            {
                technique: SolutionTechniqueEnum.HiddenSingle,
                kind: 'placement',
                result: [0, 0, 5],
                eliminations: [],
                reasonCells: [
                    [0, 0],
                    [1, 0],
                    [2, 0],
                    [3, 0],
                    [4, 0],
                    [5, 0],
                    [6, 0],
                    [7, 0],
                    [8, 0]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenSingle,
                kind: 'placement',
                result: [0, 2, 4],
                eliminations: [],
                reasonCells: [
                    [0, 2],
                    [1, 2],
                    [2, 2],
                    [3, 2],
                    [4, 2],
                    [5, 2],
                    [6, 2],
                    [7, 2],
                    [8, 2]
                ]
            }
        ]);
    });

    it('marks the fewest filled cells that block the value from the other blank cells of the unit', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '.3.678912',
            '672.95348',
            '1983425.7',
            '8597.142.',
            '.268537.1',
            '7.3924856',
            '961537284',
            '287419635',
            '34.286179'
        );
        const context = CandidateContext.fromSudoku(sudoku);
        const [columnResult] = new HiddenSingleTechnique().find(context).filter(result => result.cell.x === 0 && result.cell.y === 0);

        expect(columnResult.blockingCells?.map(cell => [cell.y, cell.x])).toStrictEqual([[3, 1]]);
    });
});
