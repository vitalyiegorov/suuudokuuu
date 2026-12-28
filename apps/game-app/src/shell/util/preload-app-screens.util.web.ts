import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";

import { ModuleLoadError } from "../../@generic/error/module-load.error.ts";

export const preloadAppScreens = () => {
  Effect.runFork(
    Effect.sleep(Duration.seconds(2)).pipe(
      Effect.andThen(
        Effect.tryPromise({
          try: () =>
            Promise.all([
              import("../../app/game.tsx"),
              import("../../app/pause.tsx"),
              import("../../app/winner.tsx"),
              import("../../app/loser.tsx"),
              import("../../app/challenge-won.ts"),
              import("../../app/challenge-lost.ts"),
              import("../../app/(tabs)/daily.ts"),
              import("../../app/(tabs)/history.tsx"),
              import("../../app/(tabs)/settings/index.tsx"),
            ]),
          catch: (cause) => ModuleLoadError.make({ cause }),
        }),
      ),
      Effect.ignoreCause,
    ),
  );
};
