import { useLingui } from "@lingui/react/macro";
import { use } from "react";

import { isDefined } from "@rnw-community/shared";

import { formatSeRatingValue } from "../../@generic/util/format-se-rating-value.util.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HistoryMissingValueText } from "../constant/history-missing-value-text.constant.ts";
import { HistorySolverProfileStyles as styles } from "../style/history-solver-profile.style.ts";

import type { HistorySeProfileInterface } from "../interface/history-se-profile.interface.ts";

interface Props {
  readonly profile: HistorySeProfileInterface;
}

export const HistorySolverProfileSubtitle = ({ profile }: Props) => {
  const { averageRecentSeRating, mostPlayedDifficulty } = profile;

  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const averageRecentSeText =
    averageRecentSeRating > 0
      ? formatSeRatingValue(averageRecentSeRating, false)
      : HistoryMissingValueText;
  const mostPlayedDifficultyText = isDefined(mostPlayedDifficulty)
    ? t(getDifficultyMessage(mostPlayedDifficulty))
    : HistoryMissingValueText;
  const subtitleStyles = [styles.subtitle, { color: theme.colors.text.hint }];

  return (
    <BlackText numberOfLines={1} style={subtitleStyles}>
      {t`Avg recent ${averageRecentSeText} · Most played ${mostPlayedDifficultyText}`}
    </BlackText>
  );
};
