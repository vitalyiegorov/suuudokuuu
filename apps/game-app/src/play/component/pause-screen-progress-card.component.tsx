import { useLingui } from "@lingui/react/macro";
import { TimelineEventKindEnum } from "@suuudokuuu/encoder";
import { getSudokuProgress } from "@suuudokuuu/progress";
import { AppCard, AppProgressBar, AppText } from "@suuudokuuu/ui";
import { use } from "react";
import { View } from "react-native";

import { GameContext } from "../../game/context/game.context.ts";
import { useCurrentRun } from "../../game/hook/use-current-run.hook.ts";
import { PauseScreenSelectorsEnum } from "../enum/pause-screen-selectors.enum.ts";
import { PauseScreenProgressCardStyles as styles } from "../style/pause-screen-progress-card.style.ts";

import { PauseScreenBoardPreview } from "./pause-screen-board-preview.component.tsx";

export const PauseScreenProgressCard = () => {
  const { t } = useLingui();
  const { engine } = use(GameContext);
  const currentRun = useCurrentRun();
  const { filledCells, percent, totalCells } = getSudokuProgress(currentRun);
  const playerCellIndexes = new Set(
    currentRun.timelineEvents.flatMap((event) =>
      event.kind === TimelineEventKindEnum.Cell ? [event.cellIndex] : [],
    ),
  );
  const percentText = `${percent}%`;

  return (
    <AppCard style={styles.container}>
      <View style={styles.board}>
        <PauseScreenBoardPreview playerCellIndexes={playerCellIndexes} sudoku={engine.Sudoku} />
      </View>

      <View style={styles.content}>
        <AppText
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          numberOfLines={1}
          style={styles.label}
          tone="hint"
          variant="overline"
        >
          {t`${filledCells}/${totalCells} filled`}
        </AppText>

        <AppText
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          numberOfLines={1}
          style={styles.value}
          testID={PauseScreenSelectorsEnum.ProgressValue}
          variant="title"
        >
          {percentText}
        </AppText>

        <AppProgressBar percent={percent} style={styles.progress} />
      </View>
    </AppCard>
  );
};
