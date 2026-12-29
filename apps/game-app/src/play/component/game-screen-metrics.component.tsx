import { useLingui } from "@lingui/react/macro";
import { DisplayMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import {
  AppMetricStrip,
  AppMetricStripItem,
  AppMetricStripSeparator,
  AppMetricStripValueItem,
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
  const elapsedTimeText = useTimerText(elapsedTime);
  const scoreText = new Intl.NumberFormat(i18n.locales).format(score);

  return (
    <AppMetricStrip style={styles.container(isWideLayout)}>
      <AppMetricStripItem
        label={t`Mistakes`}
        labelStyle={labelStyle}
        maxFontSizeMultiplier={DisplayMaxFontSizeMultiplierConstant}
        style={itemStyle}
      >
        <GameScreenMistakesValue
          maxMistakes={maxMistakes}
          isLastMistakeLeft={isLastMistakeLeft}
          mistakes={mistakes}
          valueStyle={valueStyle}
        />
      </AppMetricStripItem>
      {hasTimer && (
        <>
          <AppMetricStripSeparator style={styles.separator} />
          <AppMetricStripValueItem
            label={t`Time`}
            labelStyle={labelStyle}
            maxFontSizeMultiplier={DisplayMaxFontSizeMultiplierConstant}
            style={itemStyle}
            testID={GameScreenSelectorsEnum.Time}
            value={elapsedTimeText}
            valueStyle={valueStyle}
          />
        </>
      )}
      {!isCalmMode && (
        <>
          <AppMetricStripSeparator style={styles.separator} />
          <AppMetricStripValueItem
            label={t`Score`}
            labelStyle={labelStyle}
            maxFontSizeMultiplier={DisplayMaxFontSizeMultiplierConstant}
            style={itemStyle}
            testID={GameScreenSelectorsEnum.Score}
            value={scoreText}
            valueStyle={valueStyle}
          />
        </>
      )}
    </AppMetricStrip>
  );
};
