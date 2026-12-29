import { Trans, useLingui } from "@lingui/react/macro";
import { getDayNumber, getDayStreak } from "@suuudokuuu/progress";
import { AppSurfaceCard } from "@suuudokuuu/ui";
import { View } from "react-native";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { HistoryMissingValueText } from "../constant/history-missing-value-text.constant.ts";
import { HistoryProgressBoxStyles as styles } from "../style/history-progress-box.style.ts";
import { historyGetWinRate } from "../util/history-get-win-rate.util.ts";

import { HistoryProgressBoxCell } from "./history-progress-box-cell.component.tsx";
import { HistorySectionTitle } from "./history-section-title.component.tsx";

import type { DifficultyStatsType } from "@suuudokuuu/progress";

const historyGetTotals = (
  histories: readonly DifficultyStatsType[],
  playedDayNumbers: readonly number[],
) => {
  const gamesCompleted = histories.reduce((total, history) => total + history.gamesCompleted, 0);
  const gamesWon = histories.reduce((total, history) => total + history.gamesWon, 0);
  const cleanWins = histories.reduce(
    (total, history) => total + history.gamesWonWithoutMistakes,
    0,
  );
  const hardcoreWins = histories.reduce((total, history) => total + history.hardcoreWon, 0);
  const bestScore = histories.reduce((best, history) => Math.max(best, history.bestScore), 0);
  const dayStreak = getDayStreak(playedDayNumbers, getDayNumber(Date.now()));
  const hasHintedWins = histories.some(
    ({ averageTime, bestTime, gamesWon: wins }) =>
      wins > 0 && (bestTime === 0 || bestTime > averageTime),
  );
  const winRate = historyGetWinRate(gamesWon, gamesCompleted);

  return {
    bestScore,
    cleanWins,
    dayStreak,
    gamesCompleted,
    hasHintedWins,
    hardcoreWins,
    winRate,
  };
};

interface Props {
  readonly difficultyStats: readonly DifficultyStatsType[];
  readonly playedDayNumbers: readonly number[];
}

export const HistoryProgressBox = ({ difficultyStats, playedDayNumbers }: Props) => {
  const { i18n, t } = useLingui();
  const totals = historyGetTotals(difficultyStats, playedDayNumbers);
  const bestScoreText =
    totals.bestScore > 0
      ? new Intl.NumberFormat(i18n.locales).format(totals.bestScore)
      : HistoryMissingValueText;

  const cells = [
    { label: t`Played`, value: String(totals.gamesCompleted) },
    { label: t`Win rate`, value: `${totals.winRate}%` },
    { label: t`Play streak`, value: String(totals.dayStreak) },
    { label: t`Best score`, value: bestScoreText },
    { label: t`Clean wins`, value: String(totals.cleanWins) },
    { label: t`Hardcore wins`, value: String(totals.hardcoreWins) },
  ];

  return (
    <View style={styles.container}>
      <HistorySectionTitle>
        <Trans>Your progress</Trans>
      </HistorySectionTitle>

      <AppSurfaceCard style={styles.box}>
        {cells.map((cell, index) => (
          <HistoryProgressBoxCell
            index={index}
            key={cell.label}
            label={cell.label}
            value={cell.value}
          />
        ))}
      </AppSurfaceCard>

      {totals.hasHintedWins ? (
        <BlackText style={styles.note}>
          <Trans>
            Best score and best time count only wins without hints. Averages count every win.
          </Trans>
        </BlackText>
      ) : null}
    </View>
  );
};
