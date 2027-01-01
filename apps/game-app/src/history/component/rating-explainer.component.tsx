import { Trans, useLingui } from "@lingui/react/macro";
import { SE_RATING_CEILING } from "@suuudokuuu/rating";
import { AppDivider, AppText } from "@suuudokuuu/ui";
import { Fragment } from "react";
import { View } from "react-native";

import { isDefined, isPositiveNumber } from "@rnw-community/shared";

import { formatSeRatingValue } from "../../@generic/util/format-se-rating-value.util.ts";
import { SeRatingBandsConstant } from "../constant/se-rating-bands.constant.ts";
import { RatingExplainerSelectorsEnum } from "../enum/rating-explainer-selectors.enum.ts";
import { RatingExplainerStyles as styles } from "../style/rating-explainer.style.ts";
import { getSeRatingBand } from "../util/get-se-rating-band.util.ts";

import { RatingBadge } from "./rating-badge.component.tsx";
import { RatingExplainerBand } from "./rating-explainer-band.component.tsx";

import type { HistoryRatingSnapshotInterface } from "../interface/history-rating-snapshot.interface.ts";

interface Props {
  readonly rating: number;
  readonly isCeiling: boolean;
  readonly bestRating: HistoryRatingSnapshotInterface;
}

export const RatingExplainer = ({ rating, isCeiling, bestRating }: Props) => {
  const { t } = useLingui();

  const currentBand = getSeRatingBand(rating);
  const hasCurrentRating = isPositiveNumber(rating);
  const hasBestRating = isPositiveNumber(bestRating.rating);
  const seRatingCeilingText = formatSeRatingValue(SE_RATING_CEILING, false);

  return (
    <View style={styles.body} testID={RatingExplainerSelectorsEnum.Root}>
      <AppText tone="hint">
        <Trans>
          Suuudokuuu rates every puzzle on the Sudoku Explainer (SE) scale, the same scale serious
          solvers use to compare how hard a puzzle actually is to reason through, not just how many
          clues it has.
        </Trans>
      </AppText>

      {hasCurrentRating && (
        <View style={styles.ratingRow}>
          <RatingBadge isCeiling={isCeiling} rating={rating} />
          {isDefined(currentBand) && (
            <AppText variant="label">{t(currentBand.nameMessage)}</AppText>
          )}
        </View>
      )}

      {isCeiling && (
        <AppText tone="hint">
          <Trans>
            A “+” means this puzzle is at least SE {seRatingCeilingText}. Beyond that point, puzzles
            can chain into very long solutions, so we cap the displayed number instead of chasing
            false precision.
          </Trans>
        </AppText>
      )}

      <View>
        <AppText accessibilityRole="header" tone="hint" variant="captionStrong">
          <Trans>Bands</Trans>
        </AppText>
        <View style={styles.bands}>
          {SeRatingBandsConstant.map((band, index) => (
            <Fragment key={band.id}>
              {index > 0 ? <AppDivider inset="both" /> : null}
              <RatingExplainerBand band={band} isCurrent={currentBand?.id === band.id} />
            </Fragment>
          ))}
        </View>
      </View>

      <View style={styles.hardestSolveRow}>
        <AppText accessibilityRole="header" style={styles.hardestSolveTitle} variant="label">
          <Trans>Your hardest solve</Trans>
        </AppText>
        {hasBestRating && (
          <RatingBadge isCeiling={bestRating.isRatingCeiling} rating={bestRating.rating} />
        )}
      </View>

      {!hasBestRating && (
        <AppText tone="hint">
          <Trans>You have not finished a rated puzzle yet.</Trans>
        </AppText>
      )}
    </View>
  );
};
