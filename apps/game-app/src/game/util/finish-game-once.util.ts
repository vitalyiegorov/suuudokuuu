import * as Effect from "effect/Effect";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import type { AppServicesType } from "../../storage/type/app-services.type.ts";
import type { FieldEngine } from "@suuudokuuu/field-core";

const finishingEngines = new WeakSet<FieldEngine>();

export const finishGameOnce = (
  engine: FieldEngine,
  finishRun: Effect.Effect<void, never, AppServicesType>,
) => {
  if (finishingEngines.has(engine)) {
    return;
  }
  finishingEngines.add(engine);
  appRuntime.runFork(
    finishRun.pipe(
      Effect.tapCause((cause) => {
        finishingEngines.delete(engine);

        return logErrorCause(cause);
      }),
    ),
  );
};
