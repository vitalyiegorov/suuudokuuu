import { use } from "react";

import { isDefined } from "@rnw-community/shared";

import { useHardwareBack } from "../../chrome/hook/use-hardware-back.hook.ts";
import { GameContext } from "../../game/context/game.context.ts";

export const useGameHardwareBack = (onExit: () => void): void => {
  const { engine } = use(GameContext);

  useHardwareBack(() => {
    const { isWon, stepScript } = engine.getSnapshot();

    if (isDefined(stepScript)) {
      engine.stopStepScript();
    } else if (!isWon) {
      onExit();
    }
  });
};
