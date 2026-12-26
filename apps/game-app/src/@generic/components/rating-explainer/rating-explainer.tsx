import { Trans, useLingui } from '@lingui/react/macro';
import { SE_RATING_CEILING } from '@suuudokuuu/rating';
import { use } from 'react';
import { View } from 'react-native';

import { isDefined, isPositiveNumber } from '@rnw-community/shared';

import { BlackText } from '../../../chrome/component/black-text.component.tsx';
import { Header } from '../../../chrome/component/header.component.tsx';
import { seRatingBands } from '../../../history/constants/se-rating-band.constant.ts';
import { getSeRatingBand } from '../../../history/utils/get-se-rating-band.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.ts';
import { formatSeRatingValue } from '../../util/format-se-rating-value.util.ts';
import { RatingBadge } from '../rating-badge/rating-badge.tsx';

import { RatingExplainerSelectors } from './rating-explainer.selectors.ts';
import { RatingExplainerStyles as styles } from './rating-explainer.styles.ts';

import type { HistoryRatingSnapshotInterface } from '../../../history/interfaces/history-rating-snapshot.interface.ts';

interface Props {
    readonly rating: number;
    readonly isCeiling: boolean;
    readonly bestRating: HistoryRatingSnapshotInterface;
}

export const RatingExplainer = ({ rating, isCeiling, bestRating }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const currentBand = getSeRatingBand(rating);
    const hasCurrentRating = isPositiveNumber(rating);
    const hasBestRating = isPositiveNumber(bestRating.rating);
    const seRatingCeilingText = formatSeRatingValue(SE_RATING_CEILING, false);

    const sectionTitleStyles = [styles.sectionTitle, { color: theme.colors.text.primary }];
    const bodyTextStyles = [styles.bodyText, { color: theme.colors.text.hint }];
    const bandRowStyles = [styles.bandRow, { borderColor: theme.colors.surface.border }];
    const bandNameStyles = [styles.bandName, { color: theme.colors.text.primary }];
    const bandRangeStyles = [styles.bandRange, { color: theme.colors.text.hint }];
    const currentBandRowStyles = [styles.bandRow, { backgroundColor: theme.colors.ink, borderColor: theme.colors.ink }];
    const currentBandNameStyles = [styles.bandName, { color: theme.colors.inkText }];
    const currentBandRangeStyles = [styles.bandRange, { color: theme.colors.inkText }];

    return (
        <View style={styles.container} testID={RatingExplainerSelectors.Root}>
            <Header style={styles.title} text={t`The SE difficulty scale`} />

            <BlackText style={bodyTextStyles}>
                <Trans>
                    Suuudokuuu rates every puzzle on the Sudoku Explainer (SE) scale, the same scale serious solvers use to compare how hard
                    a puzzle actually is to reason through, not just how many clues it has.
                </Trans>
            </BlackText>

            {hasCurrentRating && (
                <View style={styles.currentRatingRow}>
                    <RatingBadge isCeiling={isCeiling} rating={rating} />
                    {isDefined(currentBand) && <BlackText style={bandNameStyles}>{t(currentBand.nameMessage)}</BlackText>}
                </View>
            )}

            {isCeiling && (
                <BlackText style={bodyTextStyles}>
                    <Trans>
                        A “+” means this puzzle is at least SE {seRatingCeilingText}. Beyond that point, puzzles can chain into very long
                        solutions, so we cap the displayed number instead of chasing false precision.
                    </Trans>
                </BlackText>
            )}

            <BlackText style={sectionTitleStyles}>
                <Trans>Bands</Trans>
            </BlackText>

            <View style={styles.bandList}>
                {seRatingBands.map(band => {
                    const isCurrentBand = currentBand?.id === band.id;
                    const rowStyles = isCurrentBand ? currentBandRowStyles : bandRowStyles;
                    const nameStyles = isCurrentBand ? currentBandNameStyles : bandNameStyles;
                    const rangeStyles = isCurrentBand ? currentBandRangeStyles : bandRangeStyles;

                    return (
                        <View key={band.id} style={rowStyles}>
                            <BlackText style={nameStyles}>{t(band.nameMessage)}</BlackText>
                            <BlackText style={rangeStyles}>{band.label}</BlackText>
                        </View>
                    );
                })}
            </View>

            <View style={styles.hardestSolveRow}>
                <BlackText style={sectionTitleStyles}>
                    <Trans>Your hardest solve</Trans>
                </BlackText>
                {hasBestRating && <RatingBadge isCeiling={bestRating.isRatingCeiling} rating={bestRating.rating} />}
            </View>

            {!hasBestRating && (
                <BlackText style={bodyTextStyles}>
                    <Trans>You have not finished a rated puzzle yet.</Trans>
                </BlackText>
            )}
        </View>
    );
};
