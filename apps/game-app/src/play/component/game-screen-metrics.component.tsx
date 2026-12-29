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

const NarrowPhoneMaxWidthConstant = 375;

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
  const { sizeClass, width } = useAppLayout();
  const isWideLayout = sizeClass === "wide";
  const isNarrowPhone = !isWideLayout && width <= NarrowPhoneMaxWidthConstant;
  const itemStyle = styles.item(isNarrowPhone);
  const labelStyle = styles.label(isNarrowPhone);
  const valueStyle = styles.value(isNarrowPhone);
  const maxFontSizeMultiplier = width < Breakpoints.md ? 1 : DisplayMaxFontSizeMultiplierConstant;
  const elapsedTimeText = useTimerText(elapsedTime);
  const scoreText = new Intl.NumberFormat(i18n.locales).format(score);

  return (
    <AppMetricStrip style={styles.container(isWideLayout)}>
      <AppMetricStripItem
        label={t`Mistakes`}
        labelStyle={labelStyle}
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={itemStyle}
      >
        <GameScreenMistakesValue
          maxMistakes={maxMistakes}
          isLastMistakeLeft={isLastMistakeLeft}
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          mistakes={mistakes}
          valueStyle={valueStyle}
        />
      </AppMetricStripItem>
      {hasTimer && (
        <>
          <AppMetricStripSeparator style={styles.separator} />
          <AppMetricStripItem
            label={t`Time`}
            labelStyle={labelStyle}
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={itemStyle}
          >
            <AppMetricStripValue
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={valueStyle}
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
            labelStyle={labelStyle}
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={itemStyle}
          >
            <AppMetricStripValue
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={valueStyle}
              testID={GameScreenSelectorsEnum.Score}
              value={scoreText}
            />
          </AppMetricStripItem>
        </>
      )}
    </AppMetricStrip>
  );
};
