import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { use } from 'react';
import { Text } from 'react-native';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { GameScreenSelectorsEnum } from '../enum/game-screen-selectors.enum.ts';
import { GameScreenMetricsStyles as styles } from '../style/game-screen-metrics.style.ts';

interface Props {
    readonly maxMistakes: number;
    readonly maxMistakesReached: boolean;
    readonly mistakes: number;
}

export const GameScreenMistakesValue = ({ maxMistakes, maxMistakesReached, mistakes }: Props) => {
    const { theme } = use(ThemeContext);
    const mistakesColor = maxMistakesReached ? theme.colors.danger : theme.colors.text.primary;
    const mistakesTextStyles = [styles.value, { color: mistakesColor, textAlign: 'center' as const }];

    return (
        <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} numberOfLines={1} style={mistakesTextStyles}>
            <Text testID={GameScreenSelectorsEnum.MistakesCount}>{mistakes}</Text>
            <Text>/</Text>
            <Text testID={GameScreenSelectorsEnum.MaxMistakesAllowed}>{maxMistakes}</Text>
        </Text>
    );
};
