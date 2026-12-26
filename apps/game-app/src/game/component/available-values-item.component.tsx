import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { use, useImperativeHandle } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
    createAnimatedComponent,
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

import { useReduceMotion } from '../../preference/hook/use-reduce-motion.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DigitButtonExhaustedProgressConstant } from '../constant/digit-button-exhausted-progress.constant.ts';
import { PanelControlHitSlopConstant } from '../constant/panel-control-hit-slop.constant.ts';
import { PanelControlSizeConstant } from '../constant/panel-control-size.constant.ts';
import { AvailableValueItemSelectorsEnum as selectors } from '../enum/available-value-item-selectors.enum.ts';
import { useDigitTextStyle } from '../hook/use-digit-text-style.hook.ts';
import { AvailableValuesItemStyles as styles } from '../style/available-values-item.style.ts';
import { DigitButtonStyles } from '../style/digit-button.style.ts';

import type { AvailableValuesItemRefInterface } from '../interface/available-values-item-ref.interface.ts';
import type { OnEventFn } from '@rnw-community/shared';
import type { Ref } from 'react';

const ReanimatedPressable = createAnimatedComponent(Pressable);

const AvailableValueProgressStrokeWidth = 3;
const AvailableValueProgressCenter = PanelControlSizeConstant / 2;
const AvailableValueProgressRadius = AvailableValueProgressCenter - AvailableValueProgressStrokeWidth / 2;
const AvailableValueProgressCircumference = 2 * Math.PI * AvailableValueProgressRadius;
const AvailableValueProgressRingTransform = `rotate(-90,${AvailableValueProgressCenter},${AvailableValueProgressCenter})`;
const AvailableValueProgressViewBox = `0 0 ${PanelControlSizeConstant} ${PanelControlSizeConstant}`;
const AvailableValueProgressOpacity = 0.65;
const PressAnimationDurationMs = 200;
const ReducedMotionHoldDurationMs = 400;
const InstantAnimationConfig = { duration: 0 };
const PressAnimationConfig = { duration: PressAnimationDurationMs };

interface Props {
    readonly value: number;
    readonly progress: number;
    readonly remaining: number;
    readonly isCorrect: boolean;
    readonly onSelect?: OnEventFn<number>;
    readonly ref: Ref<AvailableValuesItemRefInterface>;
}

// oxlint-disable-next-line max-lines-per-function -- Layout/form component requires many lines
export const AvailableValuesItem = (props: Props) => {
    const { value, onSelect, progress, remaining, isCorrect, ref } = props;

    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const isMotionReduced = useReduceMotion();
    const digitTextStyle = useDigitTextStyle();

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
    const digitAccessibilityLabel = t`Enter ${value}, ${plural(remaining, { one: '# left to place', other: '# left to place' })}`;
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
