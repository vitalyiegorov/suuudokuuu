import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { ChallengeTechniqueTierEnum } from '../enums/challenge-technique-tier.enum.ts';

const basicTechniques = new Set<SolutionTechniqueEnum>([
    SolutionTechniqueEnum.FullHouse,
    SolutionTechniqueEnum.NakedSingle,
    SolutionTechniqueEnum.HiddenSingle
]);

const cleverTechniques = new Set<SolutionTechniqueEnum>([
    SolutionTechniqueEnum.PointingPair,
    SolutionTechniqueEnum.PointingTriple,
    SolutionTechniqueEnum.BoxLineReduction,
    SolutionTechniqueEnum.NakedPair,
    SolutionTechniqueEnum.NakedTriple,
    SolutionTechniqueEnum.NakedQuad,
    SolutionTechniqueEnum.HiddenPair,
    SolutionTechniqueEnum.HiddenTriple,
    SolutionTechniqueEnum.HiddenQuad
]);

export const getTechniqueTier = (technique: SolutionTechniqueEnum): ChallengeTechniqueTierEnum => {
    if (technique === SolutionTechniqueEnum.Guess) {
        return ChallengeTechniqueTierEnum.Guess;
    }

    if (basicTechniques.has(technique)) {
        return ChallengeTechniqueTierEnum.Basic;
    }

    if (cleverTechniques.has(technique)) {
        return ChallengeTechniqueTierEnum.Clever;
    }

    return ChallengeTechniqueTierEnum.Advanced;
};
