import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { getCellKey } from '@suuudokuuu/field-core';
import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { use } from 'react';
import { Pressable, Text, View } from 'react-native';
import { createAnimatedComponent, interpolateColor, useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';

import { cs, isDefined } from '@rnw-community/shared';

import { useReduceMotion } from '../../preference/hook/use-reduce-motion.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { PanelControlHitSlopConstant } from '../constant/panel-control-hit-slop.constant.ts';
import { CandidateInputItemSelectorsEnum as selectors } from '../enum/candidate-input-item-selectors.enum.ts';
import { useDigitTextStyle } from '../hook/use-digit-text-style.hook.ts';
import { useGameSnapshot } from '../hook/use-game-snapshot.hook.ts';
import { CandidateInputItemStyles as styles } from '../style/candidate-input-item.style.ts';
import { DigitButtonStyles } from '../style/digit-button.style.ts';

import type { OnEventFn } from '@rnw-community/shared';

const ReanimatedPressable = createAnimatedComponent(Pressable);

const selectionFillAnimationDurationMs = 90;
const selectionReleaseAnimationDurationMs = 40;
const selectionInstantAnimationDurationMs = 0;

interface Props {
    readonly value: number;
    readonly isExhausted: boolean;
    readonly remaining: number;
    readonly onSelect?: OnEventFn<number>;
}

export const CandidateInputItem = (props: Props) => {
    const { value, onSelect, isExhausted, remaining } = props;

    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const { candidates, selectedCell } = useGameSnapshot();

    const isMotionReduced = useReduceMotion();
    const digitTextStyle = useDigitTextStyle();

    const isSelected = isDefined(selectedCell) && (candidates[getCellKey(selectedCell)] ?? []).includes(value);
    const selectedAnimationDuration = isSelected ? selectionFillAnimationDurationMs : selectionReleaseAnimationDurationMs;
    const selectionAnimationDuration = isMotionReduced ? selectionInstantAnimationDurationMs : selectedAnimationDuration;

    const selectionAnimation = useDerivedValue(() => withTiming(isSelected ? 1 : 0, { duration: selectionAnimationDuration }));

    const animatedStyles = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(
            selectionAnimation.value,
            [0, 1],
            [theme.colors.candidate.fill, theme.colors.candidate.fillSelected]
        )
    }));

    const handlePress = () => {
        onSelect?.(value);
    };

    const buttonStyles = [
        resolveUnistyleForAnimated(DigitButtonStyles.button),
        resolveUnistyleForAnimated(styles.button),
        { borderColor: isSelected ? theme.colors.candidate.borderSelected : theme.colors.surface.border },
        animatedStyles,
        cs(isExhausted, resolveUnistyleForAnimated(DigitButtonStyles.exhausted))
    ];
    const textStyles = [digitTextStyle, { color: isSelected ? theme.colors.candidate.textSelected : theme.colors.candidate.text }];
    const canPress = isDefined(onSelect);
    const isDisabled = !canPress || isExhausted;
    const noteAccessibilityLabel = t`Note ${value}, ${plural(remaining, { one: '# left to place', other: '# left to place' })}`;
    const noteAccessibilityState = { checked: isSelected, disabled: isDisabled };

    return (
        <View style={DigitButtonStyles.container} testID={selectors.Root}>
            <ReanimatedPressable
                accessibilityLabel={noteAccessibilityLabel}
                accessibilityRole="togglebutton"
                accessibilityState={noteAccessibilityState}
                hitSlop={PanelControlHitSlopConstant}
                style={buttonStyles}
                testID={`${selectors.Button}.${value}`}
                {...(canPress && !isExhausted && { onPress: handlePress })}
            >
                <Text allowFontScaling={false} style={textStyles}>
                    {value}
                </Text>
            </ReanimatedPressable>
        </View>
    );
};
