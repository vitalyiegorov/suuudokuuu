import { isPositiveNumber } from '@rnw-community/shared';

import { TimeConstant } from '../../@generic/constant/time.constant.ts';
import { ChallengeDurationUnit } from '../enums/challenge-duration-unit.enum.ts';

import type { ChallengeDurationPartsInterface } from '../interfaces/challenge-duration.interface.ts';

const getSecondaryPart = (unit: ChallengeDurationUnit, value: number): Pick<ChallengeDurationPartsInterface, 'secondary'> =>
    isPositiveNumber(value) ? { secondary: { unit, value } } : {};

export const getChallengeDurationParts = (seconds: number): ChallengeDurationPartsInterface => {
    const normalizedSeconds = Math.max(0, Math.floor(seconds));

    if (normalizedSeconds >= TimeConstant.secondsPerDay) {
        return {
            primary: { unit: ChallengeDurationUnit.DAY, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerDay) },
            ...getSecondaryPart(
                ChallengeDurationUnit.HOUR,
                Math.floor((normalizedSeconds % TimeConstant.secondsPerDay) / TimeConstant.secondsPerHour)
            )
        };
    }

    if (normalizedSeconds >= TimeConstant.secondsPerHour) {
        return {
            primary: { unit: ChallengeDurationUnit.HOUR, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerHour) },
            ...getSecondaryPart(
                ChallengeDurationUnit.MINUTE,
                Math.floor((normalizedSeconds % TimeConstant.secondsPerHour) / TimeConstant.secondsPerMinute)
            )
        };
    }

    if (normalizedSeconds >= TimeConstant.secondsPerMinute) {
        return {
            primary: { unit: ChallengeDurationUnit.MINUTE, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerMinute) },
            ...getSecondaryPart(ChallengeDurationUnit.SECOND, normalizedSeconds % TimeConstant.secondsPerMinute)
        };
    }

    return { primary: { unit: ChallengeDurationUnit.SECOND, value: normalizedSeconds } };
};
