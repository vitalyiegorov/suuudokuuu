import { useLingui } from "@lingui/react/macro";
import { SettingsService } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";

import { emptyFn } from "@rnw-community/shared";

import { Alert } from "../../@generic/util/alert.util.ts";
import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { SettingsType } from "@suuudokuuu/progress";

export const useSaveSettings = () => {
  const { t } = useLingui();

  return (patch: Partial<SettingsType>, onResult: OnEventFn<boolean> = emptyFn) => {
    appRuntime.runFork(
      Effect.flatMap(SettingsService, (settingsService) => settingsService.update(patch)).pipe(
        Effect.matchCauseEffect({
          onFailure: (cause) =>
            logErrorCause(cause).pipe(
              Effect.andThen(
                Effect.sync(() => {
                  Alert(t`Settings`, t`Your change could not be saved. Please try again.`);
                  onResult(false);
                }),
              ),
            ),
          onSuccess: () => Effect.sync(() => onResult(true)),
        }),
      ),
    );
  };
};
