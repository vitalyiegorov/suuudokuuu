import { useLingui } from "@lingui/react/macro";
import { AppText } from "@suuudokuuu/ui";

import { isDefined } from "@rnw-community/shared";

import { formatSeRatingValue } from "../../@generic/util/format-se-rating-value.util.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { HistoryMissingValueText } from "../constant/history-missing-value-text.constant.ts";

import type { HistorySeProfileInterface } from "../interface/history-se-profile.interface.ts";

interface Props {
  readonly profile: HistorySeProfileInterface;
}

export const HistorySolverProfileSubtitle = ({ profile }: Props) => {
  const { averageRecentSeRating, mostPlayedDifficulty } = profile;

  const { t } = useLingui();

  const averageRecentSeText =
    averageRecentSeRating > 0
      ? formatSeRatingValue(averageRecentSeRating, false)
      : HistoryMissingValueText;
  const mostPlayedDifficultyText = isDefined(mostPlayedDifficulty)
    ? t(getDifficultyMessage(mostPlayedDifficulty))
    : HistoryMissingValueText;

  return (
    <AppText numberOfLines={1} tone="hint" variant="caption">
      {t`Avg recent ${averageRecentSeText} · Most played ${mostPlayedDifficultyText}`}
    </AppText>
  );
};
