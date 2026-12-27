import { CurrentRunService } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import { awaitCurrentRunRefresh } from "./await-current-run-refresh.util.ts";

export const runCurrentRunCommand = <A>(
  command: (currentRunService: CurrentRunService["Service"]) => Effect.Effect<A>,
) =>
  appRuntime.runPromise(
    Effect.flatMap(CurrentRunService, command).pipe(
      Effect.tap(awaitCurrentRunRefresh),
      Effect.tapCause(logErrorCause),
    ),
  );
