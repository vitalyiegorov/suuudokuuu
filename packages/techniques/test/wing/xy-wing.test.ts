import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { XYWingTechnique } from '../../src/wing/technique/xy-wing.technique.ts';
import { createCandidateContextFromMap } from '../@generic/util/create-candidate-context-from-map.util.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

describe('XYWingTechnique', () => {
    it('finds two pincers that remove their shared outside value', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '534.78912',
            '672195.48',
            '198342567',
            '859761.23',
            '42685.791',
            '71392485.',
            '..15.7284',
            '287419.35',
            '.45.8.17.'
        );
        const context = CandidateContext.fromSudoku(sudoku);

        expectTechniqueResults(context, new XYWingTechnique().find(context), [
            {
                technique: SolutionTechniqueEnum.XYWing,
                kind: 'elimination',
                result: [8, 3, 6],
                eliminations: [[8, 3, 6]],
                reasonCells: [
                    [8, 0],
                    [8, 5],
                    [8, 8]
                ]
            }
        ]);
    });

    it('ignores pincers without a unique pivot value split', () => {
        expect.assertions(1);

        const context = createCandidateContextFromMap([0, 0, [1, 2]], [0, 4, [1, 2]], [4, 0, [2, 3]]);
        const results = new XYWingTechnique().find(context);

        expect(results.some(result => result.technique === SolutionTechniqueEnum.XYWing)).toBe(false);
    });
});
