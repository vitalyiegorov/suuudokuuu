import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { AppCard, AppText } from "@suuudokuuu/ui";

import { DailyStreakSummarySelectorsEnum } from "../enum/daily-streak-summary-selectors.enum.ts";
import { DailyStreakSummaryStyles as styles } from "../style/daily-streak-summary.style.ts";

interface Props {
  readonly bestStreak: number;
  readonly streak: number;
}

export const DailyStreakSummary = ({ bestStreak, streak }: Props) => {
  const { t } = useLingui();

  const streakText = t({ message: plural(streak, { one: "# day streak", other: "# day streak" }) });
  const bestStreakText = t({
    message: plural(bestStreak, { one: "Best streak: # day", other: "Best streak: # days" }),
  });

  return (
    <AppCard style={styles.card} testID={DailyStreakSummarySelectorsEnum.Root}>
      <AppText tone="hint" variant="caption">
        <Trans>Daily challenge</Trans>
      </AppText>

      <AppText testID={DailyStreakSummarySelectorsEnum.Streak} variant="heading">
        {streakText}
      </AppText>

      <AppText testID={DailyStreakSummarySelectorsEnum.BestStreak} tone="hint" variant="caption">
        {bestStreakText}
      </AppText>
    </AppCard>
  );
};
