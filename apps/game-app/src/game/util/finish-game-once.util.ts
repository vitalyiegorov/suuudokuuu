import * as Effect from 'effect/Effect';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';

import type { AppServicesType } from '../../storage/type/app-services.type.ts';
import type { FieldEngine } from '@suuudokuuu/field-core';

const finishingEngines = new WeakSet<FieldEngine>();

export const finishGameOnce = (
    engine: FieldEngine,
    persistence: Effect.Effect<void, never, AppServicesType>,
    openResultScreen: () => void
) => {
    if (finishingEngines.has(engine)) {
        return;
    }
    finishingEngines.add(engine);
    appRuntime.runFork(persistence.pipe(Effect.tapCause(logErrorCause)));
    openResultScreen();
};
