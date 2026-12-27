import { describe, expect, it } from 'bun:test';

import { isNumber } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { createTechniqueStrategies } from '../../src/technique-manager/util/create-technique-strategies.util.ts';

const nonStrategyTechniques = new Set<SolutionTechniqueEnum>([SolutionTechniqueEnum.Guess]);

const getSortedTechniques = (techniques: SolutionTechniqueEnum[]): SolutionTechniqueEnum[] =>
    [...techniques].sort((firstTechnique, secondTechnique) => firstTechnique - secondTechnique);

const getLogicalTechniques = (): SolutionTechniqueEnum[] =>
    Object.values(SolutionTechniqueEnum)
        .filter((technique): technique is SolutionTechniqueEnum => isNumber(technique))
        .filter(technique => !nonStrategyTechniques.has(technique));

describe('createTechniqueStrategies', () => {
    it('creates one ordered strategy for every logical technique', () => {
        expect.assertions(2);

        const strategies = createTechniqueStrategies();
        const techniques = strategies.map(strategy => strategy.technique);

        expect(techniques).toEqual(getSortedTechniques(techniques));
        expect(techniques).toEqual(getLogicalTechniques());
    });
});
