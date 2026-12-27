import { use } from 'react';

import { SystemMotionContext } from '../context/system-motion.context.ts';

import { useSettings } from './use-settings.hook.ts';

export const useReduceMotion = (): boolean => {
    const isSystemMotionReduced = use(SystemMotionContext);
    const { motionPreference } = useSettings();

    if (motionPreference === 'full') {
        return false;
    }

    if (motionPreference === 'reduced') {
        return true;
    }

    return isSystemMotionReduced;
};
