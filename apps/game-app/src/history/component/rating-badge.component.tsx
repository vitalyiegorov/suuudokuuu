import { useLingui } from '@lingui/react/macro';
import { SE_RATING_CEILING } from '@suuudokuuu/rating';
import { CompactMaxFontSizeMultiplierConstant, mixColors } from '@suuudokuuu/theme';
import { Pressable, Text, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { isDefined, isPositiveNumber } from '@rnw-community/shared';

import { applyColorAlpha } from '../../@generic/util/apply-color-alpha.util.ts';
import { formatSeRatingValue } from '../../@generic/util/format-se-rating-value.util.ts';
import { BlackTextStyles } from '../../chrome/style/black-text.style.ts';
import { RatingBadgeSelectorsEnum } from '../enum/rating-badge-selectors.enum.ts';
import { RatingBadgeStyles as styles } from '../style/rating-badge.style.ts';

import type { ThemeInterface } from '@suuudokuuu/theme';

const RatingRampMinRating = 1;
const RatingRampMaxRating = 12;

const ratingBadgeGetColor = (theme: Pick<ThemeInterface, 'colors'>, rating: number): string => {
    const clampedRating = Math.min(Math.max(rating, RatingRampMinRating), RatingRampMaxRating);

    if (clampedRating <= SE_RATING_CEILING) {
        const progress = (clampedRating - RatingRampMinRating) / (SE_RATING_CEILING - RatingRampMinRating);

        return mixColors(theme.colors.text.hint, theme.colors.accent, progress);
    }

    const progress = (clampedRating - SE_RATING_CEILING) / (RatingRampMaxRating - SE_RATING_CEILING);

    return mixColors(theme.colors.accent, theme.colors.danger, progress);
};

interface Props {
    readonly isCeiling: boolean;
    readonly rating: number;
    readonly onPress?: () => void;
}

export const RatingBadge = ({ isCeiling, rating, onPress }: Props) => {
    const { theme } = useUnistyles();
    const { t } = useLingui();

    if (!isPositiveNumber(rating)) {
        return null;
    }

    const ratingLabel = formatSeRatingValue(rating, isCeiling);
    const rampColor = ratingBadgeGetColor(theme, rating);
    const pillStyles = [styles.pill, { backgroundColor: theme.colors.surface.subtle, borderColor: applyColorAlpha(rampColor, 1) }];
    const valueStyles = [BlackTextStyles.text, styles.value, { color: theme.colors.surface.subtleText }];

    const badge = (
        <View style={pillStyles} testID={RatingBadgeSelectorsEnum.Root}>
            <Text
                accessibilityLabel={t`Difficulty rating ${ratingLabel}`}
                maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                numberOfLines={1}
                style={valueStyles}
            >
                {ratingLabel}
            </Text>
        </View>
    );

    if (!isDefined(onPress)) {
        return badge;
    }

    return (
        <Pressable accessibilityRole="button" onPress={onPress}>
            {badge}
        </Pressable>
    );
};
