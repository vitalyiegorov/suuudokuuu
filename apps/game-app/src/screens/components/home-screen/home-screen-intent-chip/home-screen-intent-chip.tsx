import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { View } from 'react-native';

import { BlackText } from '../../../../@generic/components/black-text/black-text.tsx';
import { HomeScreenIntentSpotlightStyles as styles } from '../home-screen-intent-spotlight/home-screen-intent-spotlight.styles.ts';

interface Props {
    readonly label: string;
}

export const HomeScreenIntentChip = ({ label }: Props) => (
    <View style={styles.chip}>
        <BlackText maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={styles.chipLabel}>
            {label}
        </BlackText>
    </View>
);
