import { useLingui } from "@lingui/react/macro";
import { SharedPayloadKindEnum } from "@suuudokuuu/encoder";
import { gameStateToString } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import Share from "react-native-share";

import { ShareError } from "../../@generic/error/share.error.ts";
import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";

export const useShareGameState = (kind: SharedPayloadKindEnum, gameState: CurrentRunType) => {
  const { t } = useLingui();
  const elapsedTimeString = useTimerText(gameState.elapsedTime);
  const { title, message } = {
    [SharedPayloadKindEnum.Challenge]: {
      title: t`SuuudokuuU Challenge`,
      message: t`I completed this Sudoku in ${elapsedTimeString}. Can you beat me?`,
    },
    [SharedPayloadKindEnum.Handoff]: {
      title: t`SuuudokuuU game handoff`,
      message: t`Continue this Sudoku exactly where I left off!`,
    },
    [SharedPayloadKindEnum.Puzzle]: {
      title: t`SuuudokuuU Sudoku Puzzle`,
      message: t`Check out this Sudoku puzzle!`,
    },
  }[kind];

  return () => {
    appRuntime.runFork(
      Effect.tryPromise({
        try: () =>
          Share.open({
            title,
            message,
            url: `https://suuudokuuu.com/shared/${gameStateToString(gameState, kind)}`,
            failOnCancel: false,
          }),
        catch: (cause) => ShareError.make({ cause }),
      }).pipe(Effect.tapCause(logErrorCause)),
    );
  };
};
