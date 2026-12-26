import { useEffect } from 'react';
import Reanimated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { animationDurationConstant } from '../../../@generic/constant/animation-duration.constant.ts';

import type { TextStyle } from 'react-native';

const comboAnimationConfig = { duration: 6 * animationDurationConstant };
const COMBO_FULL_TURN_DEGREES = 360;
const COMBO_SCALE_PEAK = 1.5;
const COMBO_TURN_INPUT = [0, 1];
const COMBO_SCALE_INPUT = [0, 0.5, 1];
const COMBO_SCALE_OUTPUT = [1, COMBO_SCALE_PEAK, 1];
const COMBO_TURN_OUTPUT = [0, COMBO_FULL_TURN_DEGREES];

interface Props {
    readonly children: string;
    readonly onFinish: () => void;
    readonly style: TextStyle;
}

export const FieldCellComboText = ({ children, onFinish, style }: Props) => {
    const animation = useSharedValue(0);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { rotate: `${interpolate(animation.value, COMBO_TURN_INPUT, COMBO_TURN_OUTPUT)}deg` },
            { scale: interpolate(animation.value, COMBO_SCALE_INPUT, COMBO_SCALE_OUTPUT) }
        ]
    }));

    useEffect(() => {
        animation.set(
            withTiming(1, comboAnimationConfig, finished => {
                if (finished === true) {
                    scheduleOnRN(onFinish);
                }
            })
        );
    }, [animation, onFinish]);

    const textStyles = [style, animatedStyle];

    return (
        <Reanimated.Text allowFontScaling={false} style={textStyles}>
            {children}
        </Reanimated.Text>
    );
};
