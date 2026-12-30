import { useLingui } from "@lingui/react/macro";
import { AppButton } from "@suuudokuuu/ui";
import { use } from "react";

import { GameContext } from "../../game/context/game.context.ts";

import type { GameSetupInterface } from "../../game/interface/game-setup.interface.ts";

interface Props {
  readonly retrySetup: GameSetupInterface;
  readonly testID: string;
}

export const NewPuzzleButton = ({ retrySetup, testID }: Props) => {
  const { t } = useLingui();
  const { create, isCreatingGame } = use(GameContext);
  const handlePress = () => create(retrySetup);

  return (
    <AppButton
      isLoading={isCreatingGame}
      onPress={handlePress}
      testID={testID}
      text={t`New puzzle`}
    />
  );
};
