import * as Effect from "effect/Effect";
import * as Linking from "expo-linking";

import { LinkOpenError } from "../error/link-open.error.ts";

export const openBetaLink = (url: string, onError: () => void) =>
  Effect.runFork(
    Effect.tryPromise({
      try: () => Linking.openURL(url),
      catch: (cause) => LinkOpenError.make({ cause }),
    }).pipe(Effect.catch(() => Effect.sync(onError))),
  );
