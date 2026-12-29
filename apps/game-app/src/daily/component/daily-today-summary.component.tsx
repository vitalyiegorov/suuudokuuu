import { Trans, useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { use } from "react";
import { View } from "react-native";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { HistoryDifficultyMeter } from "../../history/component/history-difficulty-meter.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyTodaySummarySelectorsEnum } from "../enum/daily-today-summary-selectors.enum.ts";
import { DailyTodaySummaryStyles as styles } from "../style/daily-today-summary.style.ts";

import type { DifficultyEnum } from "@suuudokuuu/generator";

interface Props {
  readonly difficulty: DifficultyEnum | undefined;
  readonly todayDateString: string;
}

export const DailyTodaySummary = ({ difficulty, todayDateString }: Props) => {
  const { i18n, t } = useLingui();
  const { theme } = use(ThemeContext);

  const { primary } = theme.colors.text;
  const eyebrowStyles = [styles.eyebrow, { color: applyColorAlpha(theme.colors.accent, 1) }];
  const dateStyles = [styles.date, { color: primary }];
  const chipStyles = [styles.chip, { borderColor: theme.colors.surface.border }];
  const chipTextStyles = [styles.chipText, { color: primary }];

  return (
    <View style={styles.root} testID={DailyTodaySummarySelectorsEnum.Root}>
      <View style={styles.titles}>
        <BlackText style={eyebrowStyles}>
          <Trans>Today</Trans>
        </BlackText>

        <BlackText style={dateStyles}>
          {new Intl.DateTimeFormat(i18n.locales, {
            day: "numeric",
            month: "long",
            timeZone: "UTC",
            weekday: "long",
          }).format(new Date(todayDateString))}
        </BlackText>
      </View>

      <View style={chipStyles} testID={DailyTodaySummarySelectorsEnum.Difficulty}>
        <HistoryDifficultyMeter difficulty={difficulty} />

        <BlackText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          style={chipTextStyles}
        >
          {t(getDifficultyMessage(difficulty))}
        </BlackText>
      </View>
    </View>
  );
};
