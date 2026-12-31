import { useRouter } from "expo-router";

import { runCurrentRunCommand } from "../util/run-current-run-command.util.ts";

import { useCurrentRunValue } from "./use-current-run-value.hook.ts";

export const useGamePause = () => {
  const router = useRouter();
  const isChallengeRun = useCurrentRunValue((currentRun) => currentRun.isChallengeRun);

  return () => {
    if (isChallengeRun) {
      return;
    }

    const openPauseScreen = () => router.replace("/pause");

    void runCurrentRunCommand((currentRunService) => currentRunService.pause()).then(
      openPauseScreen,
      openPauseScreen,
    );
  };
};
