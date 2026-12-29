import { useLingui } from "@lingui/react/macro";
import { View } from "react-native";

import { GameResultHomeButton } from "../../chrome/component/game-result-home-button.component.tsx";
import { ScreenActionBar } from "../../chrome/component/screen-action-bar.component.tsx";
import { PuzzleShareButton } from "../../game/component/puzzle-share-button.component.tsx";
import { isPuzzleShareable } from "../../game/util/is-puzzle-shareable.util.ts";
import { LoserScreenSelectorsEnum } from "../enum/loser-screen-selectors.enum.ts";
import { LoserScreenActionsStyles as styles } from "../style/loser-screen-actions.style.ts";

import { NewPuzzleButton } from "./new-puzzle-button.component.tsx";
import { RetryPuzzleButton } from "./retry-puzzle-button.component.tsx";

import type { GameSetupInterface } from "../../game/interface/game-setup.interface.ts";
import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly gameState: CurrentRunType;
  readonly retrySetup: GameSetupInterface;
}

export const LoserScreenActions = ({ gameState, retrySetup }: Props) => {
  const { t } = useLingui();

  const homeAction = (
    <GameResultHomeButton
      accessibilityLabel={t`Home`}
      testID={LoserScreenSelectorsEnum.BackHomeButton}
    />
  );

  const canReplay = isPuzzleShareable(gameState);
  const shareAction = canReplay ? (
    <PuzzleShareButton gameState={gameState} testID={LoserScreenSelectorsEnum.ShareButton} />
  ) : null;

  return (
    <View style={styles.container}>
      {canReplay ? (
        <RetryPuzzleButton gameState={gameState} testID={LoserScreenSelectorsEnum.RetryButton} />
      ) : null}

      <ScreenActionBar left={shareAction} right={homeAction}>
        <NewPuzzleButton
          retrySetup={retrySetup}
          testID={LoserScreenSelectorsEnum.NewPuzzleButton}
        />
      </ScreenActionBar>
    </View>
  );
};
