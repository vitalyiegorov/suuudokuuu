import { useLingui } from "@lingui/react/macro";
import { initialCurrentRun } from "@suuudokuuu/progress";
import * as Struct from "effect/Struct";
import { use } from "react";

import { AppLinkButton } from "../../chrome/component/app-link-button.component.tsx";
import { GameContext } from "../../game/context/game.context.ts";
import { getReplayTimeline } from "../../history/util/get-replay-timeline.util.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly gameState: CurrentRunType;
  readonly testID: string;
}

export const RetryPuzzleButton = ({ gameState, testID }: Props) => {
  const { t } = useLingui();
  const { createFromState, isCreatingGame } = use(GameContext);

  const handlePress = () =>
    createFromState({
      ...initialCurrentRun,
      ...Struct.pick(gameState, [
        "dailyDayNumber",
        "difficulty",
        "isRatingCeiling",
        "maxMistakes",
        "rating",
      ]),
      sudokuString: getReplayTimeline(gameState).givens,
    });

  return (
    <AppLinkButton
      isLoading={isCreatingGame}
      onPress={handlePress}
      testID={testID}
      text={t`Try this puzzle again`}
      variant="ghost"
    />
  );
};
