import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/ui/theme';
import { Pressable, Text, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { isDefined, isPositiveNumber } from '@rnw-community/shared';

import { applyColorAlpha } from '../../utils/apply-color-alpha.util';
import { formatSeRatingValue } from '../../utils/format-se-rating-value.util';
import { BlackTextStyles } from '../black-text/black-text.styles';

import { RatingBadgeSelectors } from './rating-badge.selectors';
import { RatingBadgeStyles as styles } from './rating-badge.styles';
import { ratingBadgeGetColor } from './utils/rating-badge-get-color.util';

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
        <View style={pillStyles} testID={RatingBadgeSelectors.Root}>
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
