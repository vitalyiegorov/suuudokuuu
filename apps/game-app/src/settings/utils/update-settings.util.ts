import { SettingsService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';

import { appRuntime } from '../../@generic/runtime/app.runtime.ts';
import { logErrorCause } from '../../@generic/utils/log-error-cause.util.ts';

import type { SettingsType } from '@suuudokuuu/progress';

export const updateSettings = (patch: Partial<SettingsType>) =>
    appRuntime.runPromise(
        Effect.flatMap(SettingsService, settingsService => settingsService.update(patch)).pipe(Effect.tapCause(logErrorCause))
    );
