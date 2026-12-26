import type { ChallengeDurationUnit } from '../enum/challenge-duration-unit.enum.ts';

export interface ChallengeDurationPartInterface {
    readonly unit: ChallengeDurationUnit;
    readonly value: number;
}

export interface ChallengeDurationPartsInterface {
    readonly primary: ChallengeDurationPartInterface;
    readonly secondary?: ChallengeDurationPartInterface;
}
