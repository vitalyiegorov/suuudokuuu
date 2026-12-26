import { describe, expect, it } from 'bun:test';

import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { interactiveTechniqueOrder } from '../../src/technique-manager/constant/interactive-technique-order.constant.ts';
import { createTechniqueStrategies } from '../../src/technique-manager/util/create-technique-strategies.util.ts';

const registryTechniqueOrder = createTechniqueStrategies().map(strategy => strategy.technique);

const excludedTechniques = [
    SolutionTechniqueEnum.AIC,
    SolutionTechniqueEnum.UniqueRectangle,
    SolutionTechniqueEnum.BivalueUniversalGrave,
    SolutionTechniqueEnum.NishioForcingChain,
    SolutionTechniqueEnum.CellForcingChain,
    SolutionTechniqueEnum.RegionForcingChain,
    SolutionTechniqueEnum.EmptyRectangle,
    SolutionTechniqueEnum.ALSXZ,
    SolutionTechniqueEnum.SueDeCoq
];

describe('interactiveTechniqueOrder', () => {
    it('should be the registry order truncated before AIC', () => {
        expect.assertions(2);

        expect([...interactiveTechniqueOrder]).toStrictEqual(registryTechniqueOrder.slice(0, interactiveTechniqueOrder.length));
        expect(interactiveTechniqueOrder.at(-1)).toBe(SolutionTechniqueEnum.SimpleColoring);
    });

    it('should exclude every technique from AIC on and keep every one before it', () => {
        expect.assertions(2);

        const excluded = registryTechniqueOrder.filter(technique => !interactiveTechniqueOrder.includes(technique));

        expect(excluded).toStrictEqual(excludedTechniques);
        expect(interactiveTechniqueOrder).toHaveLength(registryTechniqueOrder.length - excludedTechniques.length);
    });

    it('should never contain the guess fallback', () => {
        expect.assertions(1);

        expect(interactiveTechniqueOrder).not.toContain(SolutionTechniqueEnum.Guess);
    });
});
