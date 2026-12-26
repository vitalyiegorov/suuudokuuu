import { describe, expect, it } from 'bun:test';

import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { BasicFishTechnique } from '../../src/fish/technique/basic-fish.technique.ts';
import { createCandidateContextFromMap } from '../@generic/util/create-candidate-context-from-map.util.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

import type { CandidateCellSpecType } from '../@generic/type/candidate-cell-spec.type.ts';

describe('JellyfishTechnique', () => {
    it('finds four fish lines with four cover lines', () => {
        expect.assertions(1);

        const candidateSpecs: CandidateCellSpecType[] = [];

        for (const row of [0, 1, 2, 3]) {
            for (const column of [0, 3, 6, 8]) {
                candidateSpecs.push([row, column, [5, 9]]);
            }
        }

        const context = createCandidateContextFromMap(...candidateSpecs, [4, 0, [5, 8]]);

        expectTechniqueResults(context, new BasicFishTechnique({ technique: SolutionTechniqueEnum.Jellyfish, size: 4 }).find(context), [
            {
                technique: SolutionTechniqueEnum.Jellyfish,
                kind: 'elimination',
                result: [4, 0, 5],
                eliminations: [[4, 0, 5]],
                reasonCells: [
                    [0, 0],
                    [0, 3],
                    [0, 6],
                    [0, 8],
                    [1, 0],
                    [1, 3],
                    [1, 6],
                    [1, 8],
                    [2, 0],
                    [2, 3],
                    [2, 6],
                    [2, 8],
                    [3, 0],
                    [3, 3],
                    [3, 6],
                    [3, 8]
                ]
            }
        ]);
    });
});
