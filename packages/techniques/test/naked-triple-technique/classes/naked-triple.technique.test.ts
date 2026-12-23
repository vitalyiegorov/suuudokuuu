import { describe, expect, it } from 'bun:test';

import { SolutionTechniqueEnum } from '../../../src/@generic/enums/solution-technique.enum';
import { NakedSubsetTechnique } from '../../../src/naked-subset-technique/classes/naked-subset.technique';
import { createCandidateContextFromMap } from '../../@generic/test-utils/create-candidate-context-from-map.spec.util';
import { expectTechniqueResults } from '../../@generic/test-utils/expect-technique-results.spec.util';

describe('NakedTripleTechnique', () => {
    it('finds a triple whose candidates can be removed from peers', () => {
        expect.assertions(1);

        const context = createCandidateContextFromMap([0, 0, [1, 2]], [0, 1, [2, 3]], [0, 2, [1, 3]], [0, 3, [1, 4]]);

        expectTechniqueResults(context, new NakedSubsetTechnique({ technique: SolutionTechniqueEnum.NakedTriple, size: 3 }).find(context), [
            {
                technique: SolutionTechniqueEnum.NakedTriple,
                kind: 'elimination',
                result: [0, 3, 1],
                eliminations: [[0, 3, 1]],
                reasonCells: [
                    [0, 0],
                    [0, 1],
                    [0, 2]
                ]
            }
        ]);
    });
});
