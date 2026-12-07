import * as Effect from 'effect/Effect';
import * as Fiber from 'effect/Fiber';
import { useEffect, useState } from 'react';

import { emptyFn } from '@rnw-community/shared';

export const useElapsedSeconds = (initialSeconds: number, isRunning: boolean): number => {
    const [elapsedSeconds, setElapsedSeconds] = useState(initialSeconds);

    useEffect(() => {
        if (!isRunning) {
            return emptyFn;
        }

        const fiber = Effect.runFork(
            Effect.sync(() => void setElapsedSeconds(seconds => seconds + 1)).pipe(Effect.delay('1 second'), Effect.forever)
        );

        return () => void Effect.runFork(Fiber.interrupt(fiber));
    }, [isRunning]);

    return elapsedSeconds;
};
