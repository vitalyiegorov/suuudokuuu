import { useLingui } from "@lingui/react/macro";
import LucidePlus from "lucide-react-native/icons/plus";
import { use } from "react";

import { ChallengeShareButton } from "../../challenge/component/challenge-share-button.component.tsx";
import { isChallengeRecording } from "../../challenge/util/is-challenge-recording.util.ts";
import { GameResultHomeButton } from "../../chrome/component/game-result-home-button.component.tsx";
import { GlassIconButton } from "../../chrome/component/glass-icon-button.component.tsx";
import { ScreenActionBar } from "../../chrome/component/screen-action-bar.component.tsx";
import { PuzzleShareButton } from "../../game/component/puzzle-share-button.component.tsx";
import { GameContext } from "../../game/context/game.context.ts";
import { isPuzzleShareable } from "../../game/util/is-puzzle-shareable.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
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
  const { theme } = use(ThemeContext);

  const handleNewPuzzle = () => create(retrySetup);
  const homeAction = (
    <GameResultHomeButton
      accessibilityLabel={t`Home`}
      testID={WinnerScreenSelectorsEnum.HomeButton}
    />
  );

  if (isChallengeRecording(gameState)) {
    const newPuzzleAction = (
      <GlassIconButton
        accessibilityLabel={t`New puzzle`}
        isLoading={isCreatingGame}
        onPress={handleNewPuzzle}
        testID={WinnerScreenSelectorsEnum.NewPuzzleButton}
      >
        <LucidePlus color={theme.colors.surface.raisedText} />
      </GlassIconButton>
    );

    return (
      <ScreenActionBar left={newPuzzleAction} right={homeAction}>
        <ChallengeShareButton gameState={gameState} text={t`Challenge`} />
      </ScreenActionBar>
    );
  }

  const shareAction = isPuzzleShareable(gameState) ? (
    <PuzzleShareButton gameState={gameState} testID={WinnerScreenSelectorsEnum.ShareButton} />
  ) : null;

  return (
    <ScreenActionBar left={shareAction} right={homeAction}>
      <NewPuzzleButton retrySetup={retrySetup} testID={WinnerScreenSelectorsEnum.NewPuzzleButton} />
    </ScreenActionBar>
  );
};
