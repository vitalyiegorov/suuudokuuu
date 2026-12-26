import { describe, expect, it } from 'bun:test';

import { getFieldCell, Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum';
import { FinnedFishTechnique } from '../../src/fish/technique/finned-fish.technique';
import { createCandidateContextFromMap } from '../@generic/util/create-candidate-context-from-map.util';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util';

const { Field: blankField } = Sudoku.fromString(
    '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
    defaultSudokuConfig
);

describe('FinnedSwordfishTechnique', () => {
    it('finds a Swordfish with a same-box fin', () => {
        expect.assertions(1);

        const context = createCandidateContextFromMap(
            [0, 0, [5, 9]],
            [0, 3, [5, 9]],
            [0, 6, [5, 9]],
            [1, 0, [5, 9]],
            [1, 3, [5, 9]],
            [1, 6, [5, 9]],
            [3, 0, [5, 9]],
            [3, 3, [5, 9]],
            [3, 6, [5, 9]],
            [3, 7, [5, 9]],
            [4, 6, [5, 8]]
        );

        expectTechniqueResults(
            context,
            new FinnedFishTechnique({ technique: SolutionTechniqueEnum.FinnedSwordfish, size: 3, sashimi: false }).find(context),
            [
                {
                    technique: SolutionTechniqueEnum.FinnedSwordfish,
                    kind: 'elimination',
                    result: [4, 6, 5],
                    eliminations: [[4, 6, 5]],
                    reasonCells: [
                        [0, 0],
                        [0, 3],
                        [0, 6],
                        [1, 0],
                        [1, 3],
                        [1, 6],
                        [3, 0],
                        [3, 3],
                        [3, 6],
                        [3, 7]
                    ]
                },
                {
                    technique: SolutionTechniqueEnum.FinnedSwordfish,
                    kind: 'elimination',
                    result: [3, 7, 5],
                    eliminations: [[3, 7, 5]],
                    reasonCells: [
                        [0, 0],
                        [0, 3],
                        [0, 6],
                        [1, 0],
                        [1, 3],
                        [1, 6],
                        [3, 0],
                        [3, 3],
                        [3, 6],
                        [4, 6]
                    ]
                }
            ]
        );
    });

    it('targets only fish patterns that can justify the played cell', () => {
        expect.assertions(1);

        const context = createCandidateContextFromMap(
            [0, 0, [5, 9]],
            [0, 3, [5, 9]],
            [0, 6, [5, 9]],
            [1, 0, [5, 9]],
            [1, 3, [5, 9]],
            [1, 6, [5, 9]],
            [3, 0, [5, 9]],
            [3, 3, [5, 9]],
            [3, 6, [5, 9]],
            [3, 7, [5, 9]],
            [4, 6, [5, 8]]
        );
        const targetCell = getFieldCell(blankField, { x: 6, y: 4 });

        expectTechniqueResults(
            context,
            new FinnedFishTechnique({ technique: SolutionTechniqueEnum.FinnedSwordfish, size: 3, sashimi: false }).find(context, {
                cell: targetCell,
                value: 8,
                intent: 'direct'
            }),
            [
                {
                    technique: SolutionTechniqueEnum.FinnedSwordfish,
                    kind: 'elimination',
                    result: [4, 6, 5],
                    eliminations: [[4, 6, 5]],
                    reasonCells: [
                        [0, 0],
                        [0, 3],
                        [0, 6],
                        [1, 0],
                        [1, 3],
                        [1, 6],
                        [3, 0],
                        [3, 3],
                        [3, 6],
                        [3, 7]
                    ]
                }
            ]
        );
    });
});
