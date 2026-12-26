import type { ChallengeDurationUnitEnum } from '../enum/challenge-duration-unit.enum.ts';

export interface ChallengeDurationPartInterface {
    readonly unit: ChallengeDurationUnitEnum;
    readonly value: number;
}
