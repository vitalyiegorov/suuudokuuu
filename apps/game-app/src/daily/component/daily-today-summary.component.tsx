import { Trans, useLingui } from "@lingui/react/macro";
import { AppChip, AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { HistoryDifficultyMeter } from "../../history/component/history-difficulty-meter.component.tsx";
import { DailyTodaySummarySelectorsEnum } from "../enum/daily-today-summary-selectors.enum.ts";
import { DailyTodaySummaryStyles as styles } from "../style/daily-today-summary.style.ts";

import type { DifficultyEnum } from "@suuudokuuu/generator";

interface Props {
  readonly difficulty: DifficultyEnum | undefined;
  readonly todayDateString: string;
}

export const DailyTodaySummary = ({ difficulty, todayDateString }: Props) => {
  const { i18n, t } = useLingui();

  const difficultyMeter = <HistoryDifficultyMeter difficulty={difficulty} />;

  return (
    <View style={styles.root} testID={DailyTodaySummarySelectorsEnum.Root}>
      <View style={styles.titles}>
        <AppText tone="hint" variant="overline">
          <Trans>Today</Trans>
        </AppText>

        <AppText variant="label">
          {new Intl.DateTimeFormat(i18n.locales, {
            day: "numeric",
            month: "long",
            timeZone: "UTC",
            weekday: "long",
          }).format(new Date(todayDateString))}
        </AppText>
      </View>

      <AppChip
        leading={difficultyMeter}
        testID={DailyTodaySummarySelectorsEnum.Difficulty}
        text={t(getDifficultyMessage(difficulty))}
      />
    </View>
  );
};
