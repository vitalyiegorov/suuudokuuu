import { SettingsService } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import type { SettingsType } from "@suuudokuuu/progress";

export const updateSettings = (patch: Partial<SettingsType>) =>
  appRuntime.runPromise(
    Effect.flatMap(SettingsService, (settingsService) => settingsService.update(patch)).pipe(
      Effect.tapCause(logErrorCause),
    ),
  );
