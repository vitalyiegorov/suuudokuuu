import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { HiddenSubsetTechnique } from '../../src/subset/technique/hidden-subset.technique.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

describe('HiddenQuadTechnique', () => {
    it('finds a quad hidden inside four cells', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '534678.12',
            '672195348',
            '1983.25.7',
            '8.9...42.',
            '4268..7.1',
            '.13..4856',
            '961537.84',
            '28.4.9635',
            '345286179'
        );
        const context = CandidateContext.fromSudoku(sudoku);

        expectTechniqueResults(context, new HiddenSubsetTechnique({ technique: SolutionTechniqueEnum.HiddenQuad, size: 4 }).find(context), [
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 5],
                eliminations: [[3, 4, 5]],
                reasonCells: [
                    [3, 3],
                    [3, 4],
                    [3, 5],
                    [3, 8]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 5, 3],
                eliminations: [[3, 5, 3]],
                reasonCells: [
                    [3, 1],
                    [3, 3],
                    [3, 4],
                    [3, 5]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 5],
                eliminations: [[3, 4, 5]],
                reasonCells: [
                    [2, 4],
                    [3, 4],
                    [5, 4],
                    [7, 4]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 1],
                eliminations: [[3, 4, 1]],
                reasonCells: [
                    [2, 4],
                    [3, 4],
                    [4, 4],
                    [5, 4]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 5],
                eliminations: [[3, 4, 5]],
                reasonCells: [
                    [3, 4],
                    [3, 5],
                    [4, 5],
                    [5, 4]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 5, 3],
                eliminations: [[3, 5, 3]],
                reasonCells: [
                    [3, 4],
                    [3, 5],
                    [4, 4],
                    [5, 4]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 5],
                eliminations: [
                    [3, 4, 5],
                    [3, 5, 3],
                    [5, 3, 7]
                ],
                reasonCells: [
                    [3, 4],
                    [3, 5],
                    [5, 3],
                    [5, 4]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 5],
                eliminations: [
                    [3, 4, 5],
                    [5, 3, 7]
                ],
                reasonCells: [
                    [3, 4],
                    [3, 5],
                    [4, 5],
                    [5, 3]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 5, 3],
                eliminations: [
                    [3, 5, 3],
                    [5, 3, 7]
                ],
                reasonCells: [
                    [3, 4],
                    [3, 5],
                    [4, 4],
                    [5, 3]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 5],
                eliminations: [
                    [3, 4, 5],
                    [3, 5, 3]
                ],
                reasonCells: [
                    [3, 3],
                    [3, 4],
                    [3, 5],
                    [5, 3]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 1],
                eliminations: [
                    [3, 4, 1],
                    [5, 3, 7]
                ],
                reasonCells: [
                    [3, 4],
                    [4, 4],
                    [5, 3],
                    [5, 4]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 1],
                eliminations: [
                    [3, 4, 1],
                    [3, 4, 5]
                ],
                reasonCells: [
                    [3, 3],
                    [3, 4],
                    [5, 3],
                    [5, 4]
                ]
            },
            {
                technique: SolutionTechniqueEnum.HiddenQuad,
                kind: 'elimination',
                result: [3, 4, 1],
                eliminations: [[3, 4, 1]],
                reasonCells: [
                    [3, 3],
                    [3, 4],
                    [4, 4],
                    [5, 3]
                ]
            }
        ]);
    });
});
