import { describe, expect, it } from 'bun:test';

import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { isSolutionTechnique } from '../../src/technique-manager/util/is-solution-technique.util.ts';

describe('isSolutionTechnique', () => {
    it('should accept every registered technique ordinal', () => {
        expect.assertions(1);

        const unrecognised = Object.values(SolutionTechniqueEnum)
            .filter(value => typeof value === 'number')
            .filter(value => !isSolutionTechnique(value));

        expect(unrecognised).toStrictEqual([]);
    });

    it('should reject ordinals outside the enum and missing values', () => {
        expect.assertions(4);

        expect(isSolutionTechnique(-1)).toBe(false);
        expect(isSolutionTechnique(SolutionTechniqueEnum.SueDeCoq + 1)).toBe(false);
        expect(isSolutionTechnique(null)).toBe(false);
        expect(isSolutionTechnique(undefined)).toBe(false);
    });
});
