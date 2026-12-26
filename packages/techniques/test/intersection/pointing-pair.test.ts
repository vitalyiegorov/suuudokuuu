import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { PointingTechnique } from '../../src/intersection/technique/pointing.technique.ts';
import { createCandidateContextFromMap } from '../@generic/util/create-candidate-context-from-map.util.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

describe('PointingPairTechnique', () => {
    it('finds a box candidate pair confined to one line', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '534678912',
            '672195348',
            '.9834.567',
            '85.761423',
            '42685379.',
            '..392485.',
            '961537284',
            '2.7419635',
            '3.5286179'
        );
        const context = CandidateContext.fromSudoku(sudoku);

        expectTechniqueResults(context, new PointingTechnique({ technique: SolutionTechniqueEnum.PointingPair, size: 2 }).find(context), [
            {
                technique: SolutionTechniqueEnum.PointingPair,
                kind: 'elimination',
                result: [5, 8, 1],
                eliminations: [[5, 8, 1]],
                reasonCells: [
                    [5, 0],
                    [5, 1]
                ]
            }
        ]);
    });

    it('ignores candidates that span two rows in the box', () => {
        expect.assertions(1);

        const context = createCandidateContextFromMap([0, 0, [5, 6]], [0, 1, [5, 7]], [1, 2, [5, 8]], [0, 3, [5, 9]]);
        const results = new PointingTechnique({ technique: SolutionTechniqueEnum.PointingPair, size: 2 }).find(context);

        expect(results.some(result => result.technique === SolutionTechniqueEnum.PointingPair)).toBe(false);
    });
});
