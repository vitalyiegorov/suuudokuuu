import { useLingui } from "@lingui/react/macro";
import { AppActionBar, AppIconButton } from "@suuudokuuu/ui";
import LucidePlus from "lucide-react-native/icons/plus";
import { use } from "react";

import { ChallengeShareButton } from "../../challenge/component/challenge-share-button.component.tsx";
import { isChallengeRecording } from "../../challenge/util/is-challenge-recording.util.ts";
import { GameResultHomeButton } from "../../chrome/component/game-result-home-button.component.tsx";
import { PuzzleShareButton } from "../../game/component/puzzle-share-button.component.tsx";
import { GameContext } from "../../game/context/game.context.ts";
import { isPuzzleShareable } from "../../game/util/is-puzzle-shareable.util.ts";
import { WinnerScreenSelectorsEnum } from "../enum/winner-screen-selectors.enum.ts";

import { NewPuzzleButton } from "./new-puzzle-button.component.tsx";

import type { GameSetupInterface } from "../../game/interface/game-setup.interface.ts";
import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly gameState: CurrentRunType;
  readonly retrySetup: GameSetupInterface;
}

export const WinnerScreenActions = ({ gameState, retrySetup }: Props) => {
  const { t } = useLingui();
  const { create, isCreatingGame } = use(GameContext);

  const handleNewPuzzle = () => create(retrySetup);
  const homeAction = (
    <GameResultHomeButton
      accessibilityLabel={t`Home`}
      testID={WinnerScreenSelectorsEnum.HomeButton}
    />
  );

  if (isChallengeRecording(gameState)) {
    const newPuzzleAction = (
      <AppIconButton
        accessibilityLabel={t`New puzzle`}
        icon={LucidePlus}
        isLoading={isCreatingGame}
        onPress={handleNewPuzzle}
        testID={WinnerScreenSelectorsEnum.NewPuzzleButton}
      />
    );

    return (
      <AppActionBar left={newPuzzleAction} right={homeAction}>
        <ChallengeShareButton gameState={gameState} text={t`Challenge`} />
      </AppActionBar>
    );
  }

  const shareAction = isPuzzleShareable(gameState) ? (
    <PuzzleShareButton gameState={gameState} testID={WinnerScreenSelectorsEnum.ShareButton} />
  ) : null;

  return (
    <AppActionBar left={shareAction} right={homeAction}>
      <NewPuzzleButton retrySetup={retrySetup} testID={WinnerScreenSelectorsEnum.NewPuzzleButton} />
    </AppActionBar>
  );
};
