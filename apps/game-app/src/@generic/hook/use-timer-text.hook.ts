import { useLingui } from '@lingui/react/macro';

import { TimeConstant } from '../constant/time.constant.ts';

export const useTimerText = (timeInSeconds: number): string => {
    const { t } = useLingui();
    const normalizedSeconds = Math.max(0, Math.floor(timeInSeconds));

    if (normalizedSeconds >= TimeConstant.secondsPerDay) {
        const days = Math.floor(normalizedSeconds / TimeConstant.secondsPerDay);
        const hours = Math.floor((normalizedSeconds % TimeConstant.secondsPerDay) / TimeConstant.secondsPerHour);

        return `${days}${t`d`} ${hours}${t`h`}`;
    }

    if (normalizedSeconds >= TimeConstant.secondsPerHour) {
        const hours = Math.floor(normalizedSeconds / TimeConstant.secondsPerHour);
        const minutes = Math.floor((normalizedSeconds % TimeConstant.secondsPerHour) / TimeConstant.secondsPerMinute);

        return `${hours}${t`h`} ${minutes}${t`m`}`;
    }

    const minutes = Math.floor(normalizedSeconds / TimeConstant.secondsPerMinute);
    const seconds = normalizedSeconds % TimeConstant.secondsPerMinute;

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
