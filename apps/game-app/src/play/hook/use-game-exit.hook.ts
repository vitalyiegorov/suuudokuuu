import { useLingui } from "@lingui/react/macro";
import { useRouter } from "expo-router";
import { use } from "react";

import { emptyFn } from "@rnw-community/shared";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { Alert } from "../../@generic/util/alert.util.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { useCurrentRunValue } from "../../game/hook/use-current-run-value.hook.ts";
import { runCurrentRunCommand } from "../../game/util/run-current-run-command.util.ts";

export const useGameExit = () => {
  const router = useRouter();
  const { t } = useLingui();
  const { engine } = use(GameContext);
  const isChallengeRun = useCurrentRunValue((currentRun) => currentRun.isChallengeRun);

  const handleConfirmedExit = () => {
    engine.stopStepScript();
    void runCurrentRunCommand((currentRunService) => currentRunService.reset).catch(() =>
      router.dismissTo(HomeHrefConstant),
    );
  };

  return () => {
    if (!isChallengeRun) {
      void runCurrentRunCommand((currentRunService) => currentRunService.pause(false)).catch(
        emptyFn,
      );
      router.dismissTo(HomeHrefConstant);

      return;
    }

    Alert(t`Stop current run?`, t`All progress will be lost`, [
      { text: t`Cancel`, style: "cancel" },
      { text: t`OK`, onPress: handleConfirmedExit },
    ]);
  };
};
