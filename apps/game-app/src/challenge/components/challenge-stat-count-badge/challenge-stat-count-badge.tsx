import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { use } from 'react';
import { Text, View } from 'react-native';

import { ThemeContext } from '../../../theme/context/theme.context.tsx';

import { ChallengeStatCountBadgeStyles as styles } from './challenge-stat-count-badge.styles.ts';

interface Props {
    readonly count: number;
    readonly testID?: string;
}

export const ChallengeStatCountBadge = ({ count, testID }: Props) => {
    const { theme } = use(ThemeContext);

    const ringStyle = [styles.ring, { backgroundColor: theme.colors.background }];
    const badgeStyle = [styles.badge, { backgroundColor: theme.colors.danger }];
    const countStyle = [styles.count, { color: theme.colors.dangerText }];

    return (
        <View style={ringStyle}>
            <View style={badgeStyle}>
                <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={countStyle} testID={testID}>
                    {count}
                </Text>
            </View>
        </View>
    );
};
