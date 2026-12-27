import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { HiddenSubsetTechnique } from '../../src/subset/technique/hidden-subset.technique.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

describe('HiddenPairTechnique', () => {
    it('finds a pair hidden inside two cells', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '5.46..912',
            '67219.34.',
            '1983.2567',
            '859761423',
            '4268.3791',
            '713924.56',
            '96153728.',
            '287419635',
            '345286179'
        );
        const context = CandidateContext.fromSudoku(sudoku);

        expectTechniqueResults(context, new HiddenSubsetTechnique({ technique: SolutionTechniqueEnum.HiddenPair, size: 2 }).find(context), [
            {
                technique: SolutionTechniqueEnum.HiddenPair,
                kind: 'elimination',
                result: [1, 5, 8],
                eliminations: [[1, 5, 8]],
                reasonCells: [
                    [1, 5],
                    [2, 4]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenPair,
                kind: 'elimination',
                result: [1, 5, 8],
                eliminations: [[1, 5, 8]],
                reasonCells: [
                    [0, 4],
                    [1, 5]
                ]
            }
        ]);
    });
});
