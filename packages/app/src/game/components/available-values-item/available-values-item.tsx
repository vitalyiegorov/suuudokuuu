import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { use, useImperativeHandle } from 'react';
import { Pressable, Text, View } from 'react-native';
import Reanimated, {
    interpolate,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSequence,
    withTiming
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { cs, isDefined } from '@rnw-community/shared';

import { useReduceMotion } from '../../../@generic/hooks/use-reduce-motion.hook';
import { ThemeContext } from '../../../theme/context/theme.context';
import { DigitButtonExhaustedProgressConstant } from '../../constant/digit-button-exhausted-progress.constant';
import { PanelControlHitSlopConstant } from '../../constant/panel-control-size.constant';
import { useDigitTextStyle } from '../../hooks/use-digit-text-style.hook';
import { DigitButtonStyles } from '../../styles/digit-button.styles';

import { AvailableValueItemSelectors as selectors } from './available-value-item.selectors';
import { AvailableValuesItemStyles as styles } from './available-values-item.styles';
import {
    AvailableValueProgressCenter,
    AvailableValueProgressCircumference,
    AvailableValueProgressRadius,
    AvailableValueProgressRingTransform,
    AvailableValueProgressStrokeWidth,
    AvailableValueProgressViewBox
} from './constant/available-value-button.constant';

import type { OnEventFn } from '@rnw-community/shared';
import type { Ref } from 'react';

const ReanimatedPressable = Reanimated.createAnimatedComponent(Pressable);

const AvailableValueProgressOpacity = 0.65;
const PressAnimationDurationMs = 200;
const ReducedMotionHoldDurationMs = 400;
const InstantAnimationConfig = { duration: 0 };
const PressAnimationConfig = { duration: PressAnimationDurationMs };

export interface AvailableValuesItemRef {
    triggerAnimation: OnEventFn<void>;
}

interface Props {
    readonly value: number;
    readonly progress: number;
    readonly remaining: number;
    readonly correctValue?: number;
    readonly onSelect?: OnEventFn<number>;
    readonly ref: Ref<AvailableValuesItemRef>;
}

// oxlint-disable-next-line max-lines-per-function -- Layout/form component requires many lines
export const AvailableValuesItem = (props: Props) => {
    const { value, onSelect, progress, remaining, correctValue, ref } = props;

    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const isMotionReduced = useReduceMotion();
    const digitTextStyle = useDigitTextStyle();

    const isCorrect = value === correctValue;
    const pressAnimatedBgColor = isCorrect ? theme.colors.board.sameValue : theme.colors.board.error;

    const animated = useSharedValue(0);
    const animatedStyles = useAnimatedStyle(
        () => ({
            backgroundColor: interpolateColor(animated.value, [0, 1], [theme.colors.surface.raised, pressAnimatedBgColor]),
            ...(!isCorrect &&
                !isMotionReduced && {
                    transform: [
                        { translateX: interpolate(animated.value, [0, 0.5, 1], [0, -10, 10]) },
                        { rotate: `${interpolate(animated.value, [0, 0.5, 1], [0, -20, 20])}deg` }
                    ]
                })
        }),
        [pressAnimatedBgColor, isCorrect, isMotionReduced, theme.colors.surface.raised]
    );

    const triggerAnimationFn = () => {
        animated.set(
            isMotionReduced
                ? withSequence(
                      withTiming(1, InstantAnimationConfig),
                      withDelay(ReducedMotionHoldDurationMs, withTiming(0, InstantAnimationConfig))
                  )
                : withSequence(withTiming(1, PressAnimationConfig), withTiming(0, PressAnimationConfig))
        );
    };

    useImperativeHandle(ref, () => ({
        triggerAnimation: triggerAnimationFn
    }));

    const handlePress = () => {
        triggerAnimationFn();
        onSelect?.(value);
    };

    const isExhausted = progress >= DigitButtonExhaustedProgressConstant;
    const buttonStyles = [
        resolveUnistyleForAnimated(DigitButtonStyles.button),
        animatedStyles,
        cs(isExhausted, resolveUnistyleForAnimated(DigitButtonStyles.exhausted))
    ];
    const normalizedProgress = Math.min(DigitButtonExhaustedProgressConstant, Math.max(0, progress));
    const progressDashOffset = AvailableValueProgressCircumference * (1 - normalizedProgress / 100);
    const textStyles = [styles.text, digitTextStyle, { color: theme.colors.numpad.text }];
    const canPress = isDefined(onSelect);
    const isDisabled = !canPress || isExhausted;
    const digitAccessibilityLabel = t({
        message: plural(remaining, { one: `Enter ${value}, # left to place`, other: `Enter ${value}, # left to place` })
    });
    const digitAccessibilityState = { disabled: isDisabled };

    return (
        <View style={DigitButtonStyles.container} testID={selectors.Root}>
            <ReanimatedPressable
                accessibilityLabel={digitAccessibilityLabel}
                accessibilityRole="button"
                accessibilityState={digitAccessibilityState}
                hitSlop={PanelControlHitSlopConstant}
                key={value}
                style={buttonStyles}
                testID={`${selectors.Button}.${value}`}
                {...(canPress && !isExhausted && { onPress: handlePress })}
            >
                <Svg height="100%" pointerEvents="none" style={styles.progressRing} viewBox={AvailableValueProgressViewBox} width="100%">
                    <Circle
                        cx={AvailableValueProgressCenter}
                        cy={AvailableValueProgressCenter}
                        fill="none"
                        r={AvailableValueProgressRadius}
                        stroke={theme.colors.numpad.track}
                        strokeWidth={AvailableValueProgressStrokeWidth}
                    />
                    <Circle
                        cx={AvailableValueProgressCenter}
                        cy={AvailableValueProgressCenter}
                        fill="none"
                        r={AvailableValueProgressRadius}
                        stroke={theme.colors.numpad.trackFilled}
                        strokeOpacity={AvailableValueProgressOpacity}
                        transform={AvailableValueProgressRingTransform}
                        strokeDasharray={AvailableValueProgressCircumference}
                        strokeDashoffset={progressDashOffset}
                        strokeLinecap="round"
                        strokeWidth={AvailableValueProgressStrokeWidth}
                    />
                </Svg>
                <Text allowFontScaling={false} style={textStyles}>
                    {value}
                </Text>
            </ReanimatedPressable>
        </View>
    );
};
