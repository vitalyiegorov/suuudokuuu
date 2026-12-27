import { describe, expect, it } from 'bun:test';

import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { BasicFishTechnique } from '../../src/fish/technique/basic-fish.technique.ts';
import { createCandidateContextFromMap } from '../@generic/util/create-candidate-context-from-map.util.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

import type { CandidateCellSpecType } from '../@generic/type/candidate-cell-spec.type.ts';

describe('SwordfishTechnique', () => {
    it('finds three fish lines with three cover lines', () => {
        expect.assertions(1);

        const candidateSpecs: CandidateCellSpecType[] = [];

        for (const row of [0, 1, 2]) {
            for (const column of [0, 3, 6]) {
                candidateSpecs.push([row, column, [5, 9]]);
            }
        }

        const context = createCandidateContextFromMap(...candidateSpecs, [3, 0, [5, 8]], [3, 3, [5, 7]]);

        expectTechniqueResults(context, new BasicFishTechnique({ technique: SolutionTechniqueEnum.Swordfish, size: 3 }).find(context), [
            {
                technique: SolutionTechniqueEnum.Swordfish,
                kind: 'elimination',
                result: [3, 0, 5],
                eliminations: [
                    [3, 0, 5],
                    [3, 3, 5]
                ],
                reasonCells: [
                    [0, 0],
                    [0, 3],
                    [0, 6],
                    [1, 0],
                    [1, 3],
                    [1, 6],
                    [2, 0],
                    [2, 3],
                    [2, 6]
                ]
            },
            {
                technique: SolutionTechniqueEnum.Swordfish,
                kind: 'elimination',
                result: [2, 0, 5],
                eliminations: [
                    [2, 0, 5],
                    [2, 3, 5],
                    [2, 6, 5]
                ],
                reasonCells: [
                    [0, 0],
                    [0, 3],
                    [0, 6],
                    [1, 0],
                    [1, 3],
                    [1, 6],
                    [3, 0],
                    [3, 3]
                ]
            },
            {
                technique: SolutionTechniqueEnum.Swordfish,
                kind: 'elimination',
                result: [1, 0, 5],
                eliminations: [
                    [1, 0, 5],
                    [1, 3, 5],
                    [1, 6, 5]
                ],
                reasonCells: [
                    [0, 0],
                    [0, 3],
                    [0, 6],
                    [2, 0],
                    [2, 3],
                    [2, 6],
                    [3, 0],
                    [3, 3]
                ]
            },
            {
                technique: SolutionTechniqueEnum.Swordfish,
                kind: 'elimination',
                result: [0, 0, 5],
                eliminations: [
                    [0, 0, 5],
                    [0, 3, 5],
                    [0, 6, 5]
                ],
                reasonCells: [
                    [1, 0],
                    [1, 3],
                    [1, 6],
                    [2, 0],
                    [2, 3],
                    [2, 6],
                    [3, 0],
                    [3, 3]
                ]
            }
        ]);
    });
});
