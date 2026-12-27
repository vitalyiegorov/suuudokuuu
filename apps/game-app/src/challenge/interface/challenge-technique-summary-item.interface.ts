import type { ChallengeTechniqueTierEnum } from '../enum/challenge-technique-tier.enum.ts';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

export interface ChallengeTechniqueSummaryItemInterface {
    technique: SolutionTechniqueEnum;
    tier: ChallengeTechniqueTierEnum;
    count: number;
}
