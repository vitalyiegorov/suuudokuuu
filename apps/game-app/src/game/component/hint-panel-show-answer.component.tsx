import { useLingui } from "@lingui/react/macro";
import { AppButton } from "@suuudokuuu/ui";
import * as Effect from "effect/Effect";
import { use } from "react";

import { emptyFn } from "@rnw-community/shared";

import { GameContext } from "../context/game.context.ts";
import { HintPanelSelectorsEnum } from "../enum/hint-panel-selectors.enum.ts";
import { HintPanelShowAnswerStyles as styles } from "../style/hint-panel-show-answer.style.ts";
import { runCurrentRunCommand } from "../util/run-current-run-command.util.ts";

export const HintPanelShowAnswer = () => {
  const { t } = useLingui();
  const { engine } = use(GameContext);

  const handleShowAnswer = () => {
    const revealedLevelCount = engine.hintSkipToEnd();

    if (revealedLevelCount > 0) {
      void runCurrentRunCommand((currentRunService) =>
        Effect.replicateEffect(currentRunService.revealHintLevel, revealedLevelCount, {
          discard: true,
        }),
      ).catch(emptyFn);
    }
  };

  return (
    <AppButton
      onPress={handleShowAnswer}
      size="sm"
      style={styles.button}
      testID={HintPanelSelectorsEnum.SHOW_ANSWER_BUTTON}
      text={t`Show answer`}
      variant="plain"
    />
  );
};
