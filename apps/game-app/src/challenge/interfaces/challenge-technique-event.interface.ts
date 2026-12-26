import type { ChallengeTechniqueTierEnum } from '../enums/challenge-technique-tier.enum.ts';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

export interface ChallengeTechniqueEventInterface {
    cumulativeTime: number;
    technique: SolutionTechniqueEnum;
    tier: ChallengeTechniqueTierEnum;
}
