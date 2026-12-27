import { useLingui } from "@lingui/react/macro";
import { gameStateToString } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import * as Clipboard from "expo-clipboard";
import * as Sharing from "expo-sharing";
import { Share } from "react-native";

import { ClipboardError } from "../../@generic/error/clipboard.error.ts";
import { ShareError } from "../../@generic/error/share.error.ts";
import { Alert } from "../../@generic/util/alert.util.ts";
import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import type { SharedPayloadKindEnum } from "@suuudokuuu/encoder";
import type { CurrentRunType } from "@suuudokuuu/progress";

export const useShareGameState = (kind: SharedPayloadKindEnum, gameState: CurrentRunType) => {
  const { t } = useLingui();

  return () => {
    const url = `${window.location.origin}/shared/${gameStateToString(gameState, kind)}`;
    const shareLink = Effect.tryPromise({
      try: () => Share.share({ url }),
      catch: (cause) => ShareError.make({ cause }),
    }).pipe(
      Effect.catchIf(
        (error) => error.cause instanceof DOMException && error.cause.name === "AbortError",
        () => Effect.void,
      ),
    );
    const copyLink = Effect.tryPromise({
      try: () => Clipboard.setStringAsync(url),
      catch: (cause) => ClipboardError.make({ cause }),
    }).pipe(Effect.andThen(Effect.sync(() => Alert(t`Link copied`, url))));

    appRuntime.runFork(
      Effect.gen(function* () {
        const isAvailable = yield* Effect.promise(() => Sharing.isAvailableAsync());

        yield* isAvailable ? shareLink : copyLink;
      }).pipe(Effect.tapCause(logErrorCause)),
    );
  };
};
