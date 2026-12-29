import { Trans, useLingui } from "@lingui/react/macro";
import { AppSurfaceCard } from "@suuudokuuu/ui";
import { router } from "expo-router";
import { use } from "react";
import { Pressable, View } from "react-native";

import { isDefined, isPositiveNumber } from "@rnw-community/shared";

import { formatSeRatingValue } from "../../@generic/util/format-se-rating-value.util.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HistoryMissingValueText } from "../constant/history-missing-value-text.constant.ts";
import { SeRatingBandsConstant } from "../constant/se-rating-bands.constant.ts";
import { HistorySolverProfileSelectorsEnum } from "../enum/history-solver-profile-selectors.enum.ts";
import { HistorySolverProfileStyles as styles } from "../style/history-solver-profile.style.ts";
import { getRatingExplainerHref } from "../util/get-rating-explainer-href.util.ts";
import { getSeRatingBand } from "../util/get-se-rating-band.util.ts";

import { HistoryDisclosureChevron } from "./history-disclosure-chevron.component.tsx";
import { HistoryRatingBandSegment } from "./history-rating-band-segment.component.tsx";
import { HistorySectionTitle } from "./history-section-title.component.tsx";

import type { HistorySeProfileInterface } from "../interface/history-se-profile.interface.ts";
import type { CompletedGameType } from "@suuudokuuu/progress";

const historyGetRatingBandCounts = (completedGames: readonly CompletedGameType[]) =>
  SeRatingBandsConstant.map((band) => ({
    band,
    count: completedGames.filter(
      (completedGame) =>
        isPositiveNumber(completedGame.rating) &&
        getSeRatingBand(completedGame.rating)?.id === band.id,
    ).length,
  }));

interface Props {
  readonly profile: HistorySeProfileInterface;
  readonly completedGames: readonly CompletedGameType[];
}

export const HistorySolverProfile = ({ profile, completedGames }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const hasHardestSolve = profile.hardestSolveRating > 0;
  if (!hasHardestSolve) {
    return null;
  }

  const bandCounts = historyGetRatingBandCounts(completedGames);
  const maxCount = Math.max(...bandCounts.map((entry) => entry.count));
  const hasSeveralSolves = bandCounts.reduce((total, { count }) => total + count, 0) > 1;
  const seValueText = formatSeRatingValue(
    profile.hardestSolveRating,
    profile.hardestSolveIsCeiling,
  );
  const hasAverageRecentSe = profile.averageRecentSeRating > 0;
  const averageRecentSeText = hasAverageRecentSe
    ? formatSeRatingValue(profile.averageRecentSeRating, false)
    : HistoryMissingValueText;
  const mostPlayedDifficultyText = isDefined(profile.mostPlayedDifficulty)
    ? t(getDifficultyMessage(profile.mostPlayedDifficulty))
    : HistoryMissingValueText;
  const subtitleText = t`Avg recent ${averageRecentSeText} · Most played ${mostPlayedDifficultyText}`;

  const headlineStyles = [styles.headline, { color: theme.colors.text.primary }];
  const subtitleStyles = [styles.subtitle, { color: theme.colors.text.hint }];

  const handlePressHardestSolve = () => {
    router.push(getRatingExplainerHref(profile.hardestSolveRating, profile.hardestSolveIsCeiling));
  };

  return (
    <View style={styles.container} testID={HistorySolverProfileSelectorsEnum.Root}>
      <HistorySectionTitle>
        <Trans>Hardest solve</Trans>
      </HistorySectionTitle>

      <AppSurfaceCard style={styles.card}>
        <Pressable
          accessibilityRole="button"
          onPress={handlePressHardestSolve}
          style={styles.hero}
          testID={HistorySolverProfileSelectorsEnum.HardestSolve}
        >
          <View style={styles.heroText}>
            <BlackText
              adjustsFontSizeToFit
              minimumFontScale={0.62}
              numberOfLines={1}
              style={headlineStyles}
            >
              <Trans>SE {seValueText}</Trans>
            </BlackText>
            {hasSeveralSolves ? (
              <BlackText numberOfLines={1} style={subtitleStyles}>
                {subtitleText}
              </BlackText>
            ) : null}
          </View>

          <HistoryDisclosureChevron />
        </Pressable>

        {hasSeveralSolves ? (
          <View style={styles.spectrum} testID={HistorySolverProfileSelectorsEnum.Spectrum}>
            {bandCounts.map(({ band, count }) => (
              <HistoryRatingBandSegment
                band={band}
                count={count}
                key={band.id}
                maxCount={maxCount}
                testID={`${HistorySolverProfileSelectorsEnum.BandSegment}.${band.id}`}
              />
            ))}
          </View>
        ) : null}
      </AppSurfaceCard>
    </View>
  );
};
