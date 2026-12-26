import { isPositiveNumber } from '@rnw-community/shared';

import { TimeConstant } from '../../@generic/constant/time.constant.ts';
import { ChallengeDurationUnitEnum } from '../enum/challenge-duration-unit.enum.ts';

import type { ChallengeDurationPartsInterface } from '../interface/challenge-duration-parts.interface.ts';

const getSecondaryPart = (unit: ChallengeDurationUnitEnum, value: number): Pick<ChallengeDurationPartsInterface, 'secondary'> =>
    isPositiveNumber(value) ? { secondary: { unit, value } } : {};

export const getChallengeDurationParts = (seconds: number): ChallengeDurationPartsInterface => {
    const normalizedSeconds = Math.max(0, Math.floor(seconds));

    if (normalizedSeconds >= TimeConstant.secondsPerDay) {
        return {
            primary: { unit: ChallengeDurationUnitEnum.DAY, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerDay) },
            ...getSecondaryPart(
                ChallengeDurationUnitEnum.HOUR,
                Math.floor((normalizedSeconds % TimeConstant.secondsPerDay) / TimeConstant.secondsPerHour)
            )
        };
    }

    if (normalizedSeconds >= TimeConstant.secondsPerHour) {
        return {
            primary: { unit: ChallengeDurationUnitEnum.HOUR, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerHour) },
            ...getSecondaryPart(
                ChallengeDurationUnitEnum.MINUTE,
                Math.floor((normalizedSeconds % TimeConstant.secondsPerHour) / TimeConstant.secondsPerMinute)
            )
        };
    }

    if (normalizedSeconds >= TimeConstant.secondsPerMinute) {
        return {
            primary: { unit: ChallengeDurationUnitEnum.MINUTE, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerMinute) },
            ...getSecondaryPart(ChallengeDurationUnitEnum.SECOND, normalizedSeconds % TimeConstant.secondsPerMinute)
        };
    }

    return { primary: { unit: ChallengeDurationUnitEnum.SECOND, value: normalizedSeconds } };
};
