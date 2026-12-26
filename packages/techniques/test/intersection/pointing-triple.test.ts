import { describe, expect, it } from 'bun:test';

import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { PointingTechnique } from '../../src/intersection/technique/pointing.technique.ts';
import { createCandidateContextFromMap } from '../@generic/util/create-candidate-context-from-map.util.ts';
import { expectTechniqueResults } from '../@generic/util/expect-technique-results.util.ts';

describe('PointingTripleTechnique', () => {
    it('finds a box candidate triple confined to one line', () => {
        expect.assertions(1);

        const context = createCandidateContextFromMap([0, 0, [5, 6]], [0, 1, [5, 7]], [0, 2, [5, 8]], [0, 3, [5, 9]]);

        expectTechniqueResults(context, new PointingTechnique({ technique: SolutionTechniqueEnum.PointingTriple, size: 3 }).find(context), [
            {
                technique: SolutionTechniqueEnum.PointingTriple,
                kind: 'elimination',
                result: [0, 3, 5],
                eliminations: [[0, 3, 5]],
                reasonCells: [
                    [0, 0],
                    [0, 1],
                    [0, 2]
                ]
            }
        ]);
    });
});
