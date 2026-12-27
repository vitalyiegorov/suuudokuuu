import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { NakedSubsetTechnique } from '../../src/subset/technique/naked-subset.technique.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

describe('NakedQuadTechnique', () => {
    it('finds a quad whose candidates can be removed from peers', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '534678912',
            '.72.9....',
            '.9.342.6.',
            '85976.423',
            '426853.91',
            '7139248.6',
            '.6153728.',
            '287419635',
            '34528617.'
        );
        const context = CandidateContext.fromSudoku(sudoku);

        expectTechniqueResults(context, new NakedSubsetTechnique({ technique: SolutionTechniqueEnum.NakedQuad, size: 4 }).find(context), [
            {
                technique: SolutionTechniqueEnum.NakedQuad,
                kind: 'elimination',
                result: [1, 6, 5],
                eliminations: [[1, 6, 5]],
                reasonCells: [
                    [1, 7],
                    [1, 8],
                    [2, 6],
                    [2, 8]
                ]
            }
        ]);
    });
});
