import { Trans } from "@lingui/react/macro";
import { AppSurfaceCard } from "@suuudokuuu/ui";
import { router } from "expo-router";
import { use } from "react";
import { Pressable, View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { formatSeRatingValue } from "../../@generic/util/format-se-rating-value.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { SeRatingBandsConstant } from "../constant/se-rating-bands.constant.ts";
import { HistorySolverProfileSelectorsEnum } from "../enum/history-solver-profile-selectors.enum.ts";
import { HistorySolverProfileStyles as styles } from "../style/history-solver-profile.style.ts";
import { getRatingExplainerHref } from "../util/get-rating-explainer-href.util.ts";
import { getSeRatingBand } from "../util/get-se-rating-band.util.ts";

import { HistoryDisclosureChevron } from "./history-disclosure-chevron.component.tsx";
import { HistoryRatingBandSegment } from "./history-rating-band-segment.component.tsx";
import { HistorySectionTitle } from "./history-section-title.component.tsx";
import { HistorySolverProfileSubtitle } from "./history-solver-profile-subtitle.component.tsx";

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

  const headlineStyles = [styles.headline, { color: theme.colors.text.primary }];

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
            {hasSeveralSolves ? <HistorySolverProfileSubtitle profile={profile} /> : null}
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
