import { isPositiveNumber } from '@rnw-community/shared';

import { SecondsPerDay, SecondsPerHour, SecondsPerMinute } from '../../@generic/constants/time.constant.ts';
import { ChallengeDurationUnit } from '../enums/challenge-duration-unit.enum.ts';

import type { ChallengeDurationPartsInterface } from '../interfaces/challenge-duration.interface.ts';

const getSecondaryPart = (unit: ChallengeDurationUnit, value: number): Pick<ChallengeDurationPartsInterface, 'secondary'> =>
    isPositiveNumber(value) ? { secondary: { unit, value } } : {};

export const getChallengeDurationParts = (seconds: number): ChallengeDurationPartsInterface => {
    const normalizedSeconds = Math.max(0, Math.floor(seconds));

    if (normalizedSeconds >= SecondsPerDay) {
        return {
            primary: { unit: ChallengeDurationUnit.DAY, value: Math.floor(normalizedSeconds / SecondsPerDay) },
            ...getSecondaryPart(ChallengeDurationUnit.HOUR, Math.floor((normalizedSeconds % SecondsPerDay) / SecondsPerHour))
        };
    }

    if (normalizedSeconds >= SecondsPerHour) {
        return {
            primary: { unit: ChallengeDurationUnit.HOUR, value: Math.floor(normalizedSeconds / SecondsPerHour) },
            ...getSecondaryPart(ChallengeDurationUnit.MINUTE, Math.floor((normalizedSeconds % SecondsPerHour) / SecondsPerMinute))
        };
    }

    if (normalizedSeconds >= SecondsPerMinute) {
        return {
            primary: { unit: ChallengeDurationUnit.MINUTE, value: Math.floor(normalizedSeconds / SecondsPerMinute) },
            ...getSecondaryPart(ChallengeDurationUnit.SECOND, normalizedSeconds % SecondsPerMinute)
        };
    }

    return { primary: { unit: ChallengeDurationUnit.SECOND, value: normalizedSeconds } };
};
