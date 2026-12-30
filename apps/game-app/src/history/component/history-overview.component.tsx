import { useLingui } from "@lingui/react/macro";
import { AppStatus } from "@suuudokuuu/ui";
import { View } from "react-native";

import { isDefined, isNotEmptyArray, isPositiveNumber } from "@rnw-community/shared";

import { Difficulties } from "../../@generic/constant/difficulties.constant.ts";
import { HistoryOverviewStyles as styles } from "../style/history-overview.style.ts";
import { historyGetBestRating } from "../util/history-get-best-rating.util.ts";

import { HistoryDifficulties } from "./history-difficulties.component.tsx";
import { HistoryProgressBox } from "./history-progress-box.component.tsx";
import { HistorySolverProfile } from "./history-solver-profile.component.tsx";
import { HistoryTechniques } from "./history-techniques.component.tsx";

import type { HistorySeProfileInterface } from "../interface/history-se-profile.interface.ts";
import type { CompletedGameType, DifficultyStatsType } from "@suuudokuuu/progress";
import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

const HistorySeProfileRecentWinsSampleSize = 20;

const historyGetSeProfile = (
  histories: readonly DifficultyStatsType[],
  completedGames: readonly CompletedGameType[],
): HistorySeProfileInterface => {
  const bestRating = historyGetBestRating(histories);

  const ratedGames = completedGames.filter((game) => isPositiveNumber(game.rating));

  ratedGames.sort((first, second) => second.completedAt - first.completedAt);

  const recentRatedGames = ratedGames.slice(0, HistorySeProfileRecentWinsSampleSize);
  const averageRecentSeRating = isNotEmptyArray(recentRatedGames)
    ? recentRatedGames.reduce((total, game) => total + game.rating, 0) / recentRatedGames.length
    : 0;

  const mostPlayedHistory = histories.reduce((mostPlayed, history) =>
    history.gamesCompleted > mostPlayed.gamesCompleted ? history : mostPlayed,
  );
  const hasMostPlayed = isPositiveNumber(mostPlayedHistory.gamesCompleted);

  return {
    averageRecentSeRating,
    hardestSolveIsCeiling: bestRating.isRatingCeiling,
    hardestSolveRating: bestRating.rating,
    mostPlayedDifficulty: hasMostPlayed ? mostPlayedHistory.difficulty : null,
  };
};

interface Props {
  readonly completedGames: readonly CompletedGameType[];
  readonly difficultyStats: readonly DifficultyStatsType[];
  readonly playedDayNumbers: readonly number[];
  readonly techniqueUsageCounts: Partial<Record<SolutionTechniqueEnum, number>>;
}

export const HistoryOverview = ({
  completedGames,
  difficultyStats,
  playedDayNumbers,
  techniqueUsageCounts,
}: Props) => {
  const { t } = useLingui();
  const playedStats = difficultyStats.filter((stats) => stats.gamesCompleted > 0);

  if (playedStats.length === 0) {
    return (
      <AppStatus
        description={t`Your stats will build as you finish puzzles.`}
        title={t`No stats yet`}
      />
    );
  }

  const seProfile = historyGetSeProfile(difficultyStats, completedGames);
  const difficultyRows = Difficulties.map((difficulty) =>
    playedStats.find((played) => played.difficulty === difficulty),
  ).filter(isDefined);

  return (
    <View style={styles.container}>
      <HistoryProgressBox difficultyStats={difficultyStats} playedDayNumbers={playedDayNumbers} />

      <HistoryDifficulties difficultyStats={difficultyRows} />

      <HistorySolverProfile completedGames={completedGames} profile={seProfile} />

      <HistoryTechniques techniqueUsageCounts={techniqueUsageCounts} />
    </View>
  );
};
