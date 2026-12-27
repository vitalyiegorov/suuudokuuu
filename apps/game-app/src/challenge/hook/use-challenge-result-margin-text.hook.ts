import { msg, plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';

import { isDefined } from '@rnw-community/shared';

import { ChallengeDurationUnitEnum } from '../enum/challenge-duration-unit.enum.ts';
import { ChallengeResultEnum } from '../enum/challenge-result.enum.ts';

import type { ChallengeDurationPartInterface } from '../interface/challenge-duration-part.interface.ts';
import type { ChallengeDurationPartsInterface } from '../interface/challenge-duration-parts.interface.ts';
import type { MessageDescriptor } from '@lingui/core';

const getChallengeDurationPartMessage = (part: ChallengeDurationPartInterface): MessageDescriptor => {
    const { unit, value } = part;

    if (unit === ChallengeDurationUnitEnum.DAY) {
        return msg({ message: plural(value, { one: '# day', other: '# days' }) });
    }

    if (unit === ChallengeDurationUnitEnum.HOUR) {
        return msg({ message: plural(value, { one: '# hour', other: '# hours' }) });
    }

    if (unit === ChallengeDurationUnitEnum.MINUTE) {
        return msg({ message: plural(value, { one: '# minute', other: '# minutes' }) });
    }

    return msg({ message: plural(value, { one: '# second', other: '# seconds' }) });
};

export const useChallengeResultMarginText = (durationParts: ChallengeDurationPartsInterface, result: ChallengeResultEnum): string => {
    const { t } = useLingui();
    const { primary, secondary } = durationParts;
    const primaryText = t(getChallengeDurationPartMessage(primary));
    const secondaryText = isDefined(secondary) ? t(getChallengeDurationPartMessage(secondary)) : '';
    const durationText = isDefined(secondary) ? `${primaryText} ${secondaryText}` : primaryText;

    if (result === ChallengeResultEnum.TIED) {
        return t`It was a tie`;
    }

    if (result === ChallengeResultEnum.WON) {
        return t`${durationText} faster`;
    }

    return t`${durationText} slower`;
};
