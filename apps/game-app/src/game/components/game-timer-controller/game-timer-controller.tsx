import * as Effect from 'effect/Effect';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';

import { appRuntime } from '../../../@generic/runtime/app.runtime.ts';
import { logErrorCause } from '../../../@generic/utils/log-error-cause.util.ts';
import { gameTimerFocusEffect } from '../../utils/game-timer-focus-effect.util.ts';

export const GameTimerController = () => {
    const { replace } = useRouter();

    useFocusEffect(
        useCallback(() => {
            const timerFiber = appRuntime.runFork(gameTimerFocusEffect(() => replace('/pause')).pipe(Effect.tapCause(logErrorCause)));

            return () => timerFiber.interruptUnsafe();
        }, [replace])
    );

    return null;
};
