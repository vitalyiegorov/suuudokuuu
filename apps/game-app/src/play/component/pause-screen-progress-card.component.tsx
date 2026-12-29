import { useLingui } from "@lingui/react/macro";
import { TimelineEventKindEnum } from "@suuudokuuu/encoder";
import { getSudokuProgress } from "@suuudokuuu/progress";
import { AppProgressBar, AppSurfaceCard } from "@suuudokuuu/ui";
import { use } from "react";
import { View } from "react-native";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { GameContext } from "../../game/context/game.context.ts";
import { useCurrentRun } from "../../game/hook/use-current-run.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { PauseScreenSelectorsEnum } from "../enum/pause-screen-selectors.enum.ts";
import { PauseScreenProgressCardStyles as styles } from "../style/pause-screen-progress-card.style.ts";

import { PauseScreenBoardPreview } from "./pause-screen-board-preview.component.tsx";

export const PauseScreenProgressCard = () => {
  const { t } = useLingui();
  const { engine } = use(GameContext);
  const { theme } = use(ThemeContext);
  const currentRun = useCurrentRun();
  const { filledCells, percent, totalCells } = getSudokuProgress(currentRun);
  const playerCellIndexes = new Set(
    currentRun.timelineEvents.flatMap((event) =>
      event.kind === TimelineEventKindEnum.Cell ? [event.cellIndex] : [],
    ),
  );
  const labelStyles = [styles.label, { color: theme.colors.text.hint }];
  const valueStyles = [styles.value, { color: theme.colors.text.primary }];
  const percentText = `${percent}%`;

  return (
    <AppSurfaceCard size="compact" style={styles.container}>
      <View style={styles.board}>
        <PauseScreenBoardPreview playerCellIndexes={playerCellIndexes} sudoku={engine.Sudoku} />
      </View>

      <View style={styles.content}>
        <BlackText
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          numberOfLines={1}
          style={labelStyles}
        >
          {t`${filledCells}/${totalCells} filled`}
        </BlackText>

        <BlackText
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          numberOfLines={1}
          style={valueStyles}
          testID={PauseScreenSelectorsEnum.ProgressValue}
        >
          {percentText}
        </BlackText>

        <AppProgressBar percent={percent} style={styles.progress} />
      </View>
    </AppSurfaceCard>
  );
};
