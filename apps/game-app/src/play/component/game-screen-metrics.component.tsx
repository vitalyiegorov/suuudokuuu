import { useLingui } from "@lingui/react/macro";
import { Breakpoints, DisplayMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import {
  AppMetricStrip,
  AppMetricStripItem,
  AppMetricStripSeparator,
  AppMetricStripValue,
  useAppLayout,
} from "@suuudokuuu/ui";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { GameScreenSelectorsEnum } from "../enum/game-screen-selectors.enum.ts";
import { GameScreenMetricsStyles as styles } from "../style/game-screen-metrics.style.ts";

import { GameScreenMistakesValue } from "./game-screen-mistakes-value.component.tsx";

interface Props {
  readonly elapsedTime: number;
  readonly hasTimer: boolean;
  readonly maxMistakes: number;
  readonly isLastMistakeLeft: boolean;
  readonly mistakes: number;
  readonly score: number;
}

export const GameScreenMetrics = ({
  elapsedTime,
  hasTimer,
  maxMistakes,
  isLastMistakeLeft,
  mistakes,
  score,
}: Props) => {
  const { i18n, t } = useLingui();
  const isCalmMode = useSettings().calmMode;
  const { width } = useAppLayout();
  const maxFontSizeMultiplier = width < Breakpoints.md ? 1 : DisplayMaxFontSizeMultiplierConstant;
  const elapsedTimeText = useTimerText(elapsedTime);
  const scoreText = new Intl.NumberFormat(i18n.locales).format(score);

  return (
    <AppMetricStrip style={styles.container}>
      <AppMetricStripItem
        label={t`Mistakes`}
        labelStyle={styles.label}
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={styles.item}
      >
        <GameScreenMistakesValue
          maxMistakes={maxMistakes}
          isLastMistakeLeft={isLastMistakeLeft}
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          mistakes={mistakes}
          valueStyle={styles.value}
        />
      </AppMetricStripItem>
      {hasTimer && (
        <>
          <AppMetricStripSeparator style={styles.separator} />
          <AppMetricStripItem
            label={t`Time`}
            labelStyle={styles.label}
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={styles.item}
          >
            <AppMetricStripValue
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={styles.value}
              testID={GameScreenSelectorsEnum.Time}
              value={elapsedTimeText}
            />
          </AppMetricStripItem>
        </>
      )}
      {!isCalmMode && (
        <>
          <AppMetricStripSeparator style={styles.separator} />
          <AppMetricStripItem
            label={t`Score`}
            labelStyle={styles.label}
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={styles.item}
          >
            <AppMetricStripValue
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={styles.value}
              testID={GameScreenSelectorsEnum.Score}
              value={scoreText}
            />
          </AppMetricStripItem>
        </>
      )}
    </AppMetricStrip>
  );
};
