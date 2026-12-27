import { CurrentRunService, initialCurrentRun } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as Fiber from 'effect/Fiber';
import * as Option from 'effect/Option';
import { useEffect, useState } from 'react';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';

import type { CurrentRunType } from '@suuudokuuu/progress';

export const useResetGame = (): CurrentRunType | null => {
    const [finishedRun, setFinishedRun] = useState<CurrentRunType | null>(null);

    useEffect(() => {
        const fiber = appRuntime.runFork(
            Effect.flatMap(CurrentRunService, currentRunService => currentRunService.reset).pipe(
                Effect.uninterruptible,
                Effect.tap(run => Effect.sync(() => setFinishedRun(Option.getOrElse(run, () => initialCurrentRun)))),
                Effect.tapCause(logErrorCause)
            )
        );

        return () => void appRuntime.runFork(Fiber.interrupt(fiber));
    }, []);

    return finishedRun;
};
