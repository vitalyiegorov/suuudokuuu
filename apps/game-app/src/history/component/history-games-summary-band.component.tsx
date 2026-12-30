import { useLingui } from "@lingui/react/macro";
import { AppSection } from "@suuudokuuu/ui";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { HistoryMissingValueText } from "../constant/history-missing-value-text.constant.ts";
import { HistoryGamesSummaryBandSelectorsEnum } from "../enum/history-games-summary-band-selectors.enum.ts";
import { historyGetWinRate } from "../util/history-get-win-rate.util.ts";

import { HistoryMetricGrid } from "./history-metric-grid.component.tsx";

import type { DifficultyStatsType } from "@suuudokuuu/progress";

interface Props {
  readonly stats: DifficultyStatsType;
}

export const HistoryGamesSummaryBand = ({ stats }: Props) => {
  const { i18n, t } = useLingui();
  const {
    bestScore,
    bestTime,
    gamesCompleted,
    gamesWon,
    gamesLost,
    averageTime,
    gamesWonWithoutMistakes,
    hardcoreWon,
    challengesWon,
    challengesLost,
  } = stats;

  const bestTimeText = useTimerText(bestTime);
  const averageTimeText = useTimerText(averageTime);

  const challengesCompleted = challengesWon + challengesLost;
  const cells = [
    { label: t`Win rate`, value: `${historyGetWinRate(gamesWon, gamesCompleted)}%` },
    { label: t`Won`, value: String(gamesWon) },
    { label: t`Lost`, value: String(gamesLost) },
    {
      label: t`Best score`,
      value:
        bestScore > 0
          ? new Intl.NumberFormat(i18n.locales).format(bestScore)
          : HistoryMissingValueText,
    },
    { label: t`Best time`, value: bestTime > 0 ? bestTimeText : HistoryMissingValueText },
    { label: t`Average`, value: averageTime > 0 ? averageTimeText : HistoryMissingValueText },
    { label: t`Clean wins`, value: String(gamesWonWithoutMistakes) },
    { label: t`Hardcore wins`, value: String(hardcoreWon) },
    {
      label: t`Challenges`,
      value:
        challengesCompleted > 0
          ? `${challengesWon}/${challengesCompleted}`
          : HistoryMissingValueText,
    },
  ];

  return (
    <AppSection testID={HistoryGamesSummaryBandSelectorsEnum.Root}>
      <HistoryMetricGrid cells={cells} />
    </AppSection>
  );
};
