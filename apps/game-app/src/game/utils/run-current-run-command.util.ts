import { CurrentRunService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';

import { appRuntime } from '../../@generic/runtime/app.runtime';
import { logErrorCause } from '../../@generic/utils/log-error-cause.util';

import { awaitCurrentRunRefresh } from './await-current-run-refresh.util';

export const runCurrentRunCommand = <A>(command: (currentRunService: CurrentRunService['Service']) => Effect.Effect<A>) =>
    appRuntime.runPromise(
        Effect.flatMap(CurrentRunService, command).pipe(Effect.tap(awaitCurrentRunRefresh), Effect.tapCause(logErrorCause))
    );
