import { describe, expect, it } from 'bun:test';

import { SolutionTechniqueEnum } from '../../../src/@generic/enums/solution-technique.enum';
import { FinnedFishTechnique } from '../../../src/finned-fish-technique/classes/finned-fish.technique';
import { createCandidateContextFromMap } from '../../@generic/test-utils/create-candidate-context-from-map.spec.util';
import { expectTechniqueResults } from '../../@generic/test-utils/expect-technique-results.spec.util';

describe('FinnedXWingTechnique', () => {
    it('finds an X-Wing with a same-box fin', () => {
        expect.assertions(1);

        const context = createCandidateContextFromMap(
            [0, 0, [5, 6]],
            [0, 1, [5, 7]],
            [0, 4, [5, 8]],
            [1, 0, [5, 6]],
            [1, 4, [5, 8]],
            [2, 0, [5, 9]]
        );

        expectTechniqueResults(
            context,
            new FinnedFishTechnique({ technique: SolutionTechniqueEnum.FinnedXWing, size: 2, sashimi: false }).find(context),
            [
                {
                    technique: SolutionTechniqueEnum.FinnedXWing,
                    kind: 'elimination',
                    result: [2, 0, 5],
                    eliminations: [[2, 0, 5]],
                    reasonCells: [
                        [0, 0],
                        [0, 1],
                        [0, 4],
                        [1, 0],
                        [1, 4]
                    ]
                },
                {
                    technique: SolutionTechniqueEnum.FinnedXWing,
                    kind: 'elimination',
                    result: [0, 1, 5],
                    eliminations: [[0, 1, 5]],
                    reasonCells: [
                        [0, 0],
                        [0, 4],
                        [1, 0],
                        [1, 4],
                        [2, 0]
                    ]
                }
            ]
        );
    });
});
