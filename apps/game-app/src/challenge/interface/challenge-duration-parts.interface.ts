import type { ChallengeDurationPartInterface } from './challenge-duration-part.interface.ts';

export interface ChallengeDurationPartsInterface {
    readonly primary: ChallengeDurationPartInterface;
    readonly secondary?: ChallengeDurationPartInterface;
}
