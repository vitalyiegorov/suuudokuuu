import * as Clock from 'effect/Clock';
import * as Effect from 'effect/Effect';
import * as Fiber from 'effect/Fiber';
import { useEffect, useState } from 'react';

import { emptyFn } from '@rnw-community/shared';

const NANOSECONDS_PER_SECOND = 1_000_000_000n;

export const useElapsedSeconds = (initialSeconds: number, isRunning: boolean): number => {
    const [elapsedSeconds, setElapsedSeconds] = useState(initialSeconds);

    useEffect(() => {
        if (!isRunning) {
            return emptyFn;
        }

        const fiber = Effect.runFork(
            Effect.gen(function* () {
                const startedAt = yield* Clock.monotonicTimeNanos;

                return yield* Clock.monotonicTimeNanos.pipe(
                    Effect.tap(now =>
                        Effect.sync(() => void setElapsedSeconds(initialSeconds + Number((now - startedAt) / NANOSECONDS_PER_SECOND)))
                    ),
                    Effect.delay('1 second'),
                    Effect.forever
                );
            })
        );

        return () => void Effect.runFork(Fiber.interrupt(fiber));
    }, [initialSeconds, isRunning]);

    return elapsedSeconds;
};
