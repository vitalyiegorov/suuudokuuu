import { useLingui } from "@lingui/react/macro";
import { AppButton } from "@suuudokuuu/ui";
import LucideRotateCcw from "lucide-react-native/icons/rotate-ccw";
import { use } from "react";

import { GameContext } from "../../game/context/game.context.ts";
import { decodeSharedGameState } from "../../game/util/decode-shared-game-state.util.ts";
import { ChallengeTryAgainButtonSelectorsEnum } from "../enum/challenge-try-again-button-selectors.enum.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly gameState: CurrentRunType;
}

export const ChallengeTryAgainButton = ({ gameState }: Props) => {
  const { createFromState, isCreatingGame } = use(GameContext);

  const { t } = useLingui();

  const handleTryAgain = () => {
    createFromState(decodeSharedGameState(gameState.challengeState).gameState);
  };

  return (
    <AppButton
      icon={LucideRotateCcw}
      isLoading={isCreatingGame}
      onPress={handleTryAgain}
      testID={ChallengeTryAgainButtonSelectorsEnum.Root}
      text={t`Try again`}
    />
  );
};
