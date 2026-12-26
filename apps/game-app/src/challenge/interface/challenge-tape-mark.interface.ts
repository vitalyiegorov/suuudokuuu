import type { ChallengeTechniqueTierEnum } from '../enum/challenge-technique-tier.enum.ts';

export interface ChallengeTapeMarkInterface {
    readonly complexity: number;
    readonly isAway: boolean;
    readonly tier: ChallengeTechniqueTierEnum | null;
}
