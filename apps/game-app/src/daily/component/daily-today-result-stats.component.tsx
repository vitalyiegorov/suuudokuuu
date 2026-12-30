import { useLingui } from "@lingui/react/macro";
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from "@suuudokuuu/ui";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { DailyTodayResultStatsSelectorsEnum } from "../enum/daily-today-result-stats-selectors.enum.ts";

import type { DailyResultType } from "@suuudokuuu/progress";

interface Props {
  readonly result: DailyResultType;
}

export const DailyTodayResultStats = ({ result }: Props) => {
  const { i18n, t } = useLingui();
  const elapsedTimeText = useTimerText(result.elapsedTime);

  return (
    <AppMetricStrip>
      <AppMetricStripValueItem
        label={t`Time`}
        size="md"
        testID={DailyTodayResultStatsSelectorsEnum.Time}
        value={elapsedTimeText}
      />

      <AppMetricStripSeparator />

      <AppMetricStripValueItem
        label={t`Score`}
        size="md"
        testID={DailyTodayResultStatsSelectorsEnum.Score}
        value={new Intl.NumberFormat(i18n.locales).format(result.score)}
      />

      <AppMetricStripSeparator />

      <AppMetricStripValueItem
        label={t`Mistakes`}
        size="md"
        testID={DailyTodayResultStatsSelectorsEnum.Mistakes}
        value={String(result.mistakes)}
      />
    </AppMetricStrip>
  );
};
