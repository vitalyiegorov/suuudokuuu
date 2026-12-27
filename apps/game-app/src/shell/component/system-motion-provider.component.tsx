import * as Effect from 'effect/Effect';
import * as Fiber from 'effect/Fiber';
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { SystemMotionContext } from '../../preference/context/system-motion.context.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const SystemMotionProvider = ({ children }: Props) => {
    const [isSystemMotionReduced, setIsSystemMotionReduced] = useState(false);

    useEffect(() => {
        const fiber = appRuntime.runFork(
            Effect.promise(() => AccessibilityInfo.isReduceMotionEnabled()).pipe(
                Effect.tap(isEnabled => Effect.sync(() => setIsSystemMotionReduced(isEnabled))),
                Effect.tapCause(logErrorCause)
            )
        );
        const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', isEnabled => {
            appRuntime.runFork(Fiber.interrupt(fiber));
            setIsSystemMotionReduced(isEnabled);
        });

        return () => {
            appRuntime.runFork(Fiber.interrupt(fiber));
            subscription.remove();
        };
    }, []);

    return <SystemMotionContext value={isSystemMotionReduced}>{children}</SystemMotionContext>;
};
