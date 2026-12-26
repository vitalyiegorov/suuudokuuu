import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { FullHouseTechnique } from '../../src/single/technique/full-house.technique.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

describe('FullHouseTechnique', () => {
    it('finds a cell that completes a unit with one blank', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '12345678.',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const context = CandidateContext.fromSudoku(sudoku);

        expectTechniqueResults(context, new FullHouseTechnique().find(context), [
            {
                technique: SolutionTechniqueEnum.FullHouse,
                kind: 'placement',
                result: [0, 8, 9],
                eliminations: [],
                reasonCells: [
                    [0, 0],
                    [0, 1],
                    [0, 2],
                    [0, 3],
                    [0, 4],
                    [0, 5],
                    [0, 6],
                    [0, 7],
                    [0, 8]
                ]
            }
        ]);
    });
});
