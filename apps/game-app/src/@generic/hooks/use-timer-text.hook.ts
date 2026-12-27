import { useLingui } from '@lingui/react/macro';

import { SecondsPerDay, SecondsPerHour, SecondsPerMinute } from '../constants/time.constant.ts';

export const useTimerText = (timeInSeconds: number): string => {
    const { t } = useLingui();
    const normalizedSeconds = Math.max(0, Math.floor(timeInSeconds));

    if (normalizedSeconds >= SecondsPerDay) {
        const days = Math.floor(normalizedSeconds / SecondsPerDay);
        const hours = Math.floor((normalizedSeconds % SecondsPerDay) / SecondsPerHour);

        return `${days}${t`d`} ${hours}${t`h`}`;
    }

    if (normalizedSeconds >= SecondsPerHour) {
        const hours = Math.floor(normalizedSeconds / SecondsPerHour);
        const minutes = Math.floor((normalizedSeconds % SecondsPerHour) / SecondsPerMinute);

        return `${hours}${t`h`} ${minutes}${t`m`}`;
    }

    const minutes = Math.floor(normalizedSeconds / SecondsPerMinute);
    const seconds = normalizedSeconds % SecondsPerMinute;

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
