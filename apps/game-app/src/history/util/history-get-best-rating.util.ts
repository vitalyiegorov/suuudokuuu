import type { HistoryRatingSnapshotInterface } from "../interface/history-rating-snapshot.interface.ts";
import type { DifficultyStatsType } from "@suuudokuuu/progress";

export const historyGetBestRating = (
  difficultyStats: readonly DifficultyStatsType[],
): HistoryRatingSnapshotInterface =>
  difficultyStats.reduce<HistoryRatingSnapshotInterface>(
    (best, stats) =>
      stats.bestRating > best.rating
        ? { rating: stats.bestRating, isRatingCeiling: stats.isBestRatingCeiling }
        : best,
    { rating: 0, isRatingCeiling: false },
  );
