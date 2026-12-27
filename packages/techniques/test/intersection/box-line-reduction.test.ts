import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { BoxLineReductionTechnique } from '../../src/intersection/technique/box-line-reduction.technique.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

describe('BoxLineReductionTechnique', () => {
    it('finds a line candidate confined to one box', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '53.678912',
            '672195348',
            '19.342567',
            '85.761.23',
            '..6853791',
            '713924856',
            '.61537284',
            '287419635',
            '3.5286179'
        );
        const context = CandidateContext.fromSudoku(sudoku);

        expectTechniqueResults(context, new BoxLineReductionTechnique().find(context), [
            {
                technique: SolutionTechniqueEnum.BoxLineReduction,
                kind: 'elimination',
                result: [3, 2, 4],
                eliminations: [[3, 2, 4]],
                reasonCells: [
                    [4, 0],
                    [4, 1]
                ]
            }
        ]);
    });
});
