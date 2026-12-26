import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { use } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { ThemeContext } from '../../../../theme/context/theme.context.tsx';
import { DifficultyComplexitySliderThumbRadius } from '../constant/difficulty-complexity-slider.constant.ts';
import { DifficultyComplexitySliderStyles as styles } from '../difficulty-complexity-slider.styles.ts';

import type { SharedValue } from 'react-native-reanimated';

interface Props {
    readonly difficultyProgressValue: SharedValue<number>;
    readonly isRightToLeft: boolean;
    readonly railWidth: number;
}

export const DifficultyComplexityRailTrack = ({ difficultyProgressValue, isRightToLeft, railWidth }: Props) => {
    const { theme } = use(ThemeContext);

    const sliderTrackStyles = [styles.sliderTrack, { backgroundColor: theme.colors.text.primary }];
    const sliderFillAnimatedStyles = useAnimatedStyle(() => ({ width: difficultyProgressValue.value * railWidth }));
    const sliderFillStyles = [
        resolveUnistyleForAnimated(styles.sliderFill(isRightToLeft)),
        { backgroundColor: theme.colors.text.primary },
        sliderFillAnimatedStyles
    ];
    const sliderThumbAnimatedStyles = useAnimatedStyle(() => ({
        opacity: railWidth > 0 ? 1 : 0,
        transform: [
            {
                translateX:
                    (isRightToLeft ? 1 - difficultyProgressValue.value : difficultyProgressValue.value) * railWidth -
                    DifficultyComplexitySliderThumbRadius
            }
        ]
    }));
    const sliderThumbStyles = [
        resolveUnistyleForAnimated(styles.sliderThumb),
        { backgroundColor: theme.colors.background },
        sliderThumbAnimatedStyles
    ];

    const sliderThumbCoreStyles = [styles.sliderThumbCore, { backgroundColor: theme.colors.text.primary }];

    return (
        <>
            <View style={sliderTrackStyles} />
            <Animated.View style={sliderFillStyles} />
            <Animated.View style={sliderThumbStyles}>
                <View style={sliderThumbCoreStyles} />
            </Animated.View>
        </>
    );
};
