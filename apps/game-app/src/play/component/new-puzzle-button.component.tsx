import { useLingui } from "@lingui/react/macro";
import { use } from "react";

import { AppLinkButton } from "../../chrome/component/app-link-button.component.tsx";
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
    <AppLinkButton
      isLoading={isCreatingGame}
      onPress={handlePress}
      testID={testID}
      text={t`New puzzle`}
    />
  );
};
