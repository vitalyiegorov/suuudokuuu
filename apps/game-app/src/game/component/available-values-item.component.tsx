import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { resolveUnistyleForAnimated } from "@suuudokuuu/ui";
import { use, useImperativeHandle } from "react";
import { Pressable, Text, View } from "react-native";
import {
  createAnimatedComponent,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { cs } from "@rnw-community/shared";

import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DigitButtonExhaustedProgressConstant } from "../constant/digit-button-exhausted-progress.constant.ts";
import { PanelControlConstant } from "../constant/panel-control.constant.ts";
import { AvailableValueItemSelectorsEnum as selectors } from "../enum/available-value-item-selectors.enum.ts";
import { useDigitTextStyle } from "../hook/use-digit-text-style.hook.ts";
import { AvailableValuesItemStyles as styles } from "../style/available-values-item.style.ts";
import { DigitButtonStyles } from "../style/digit-button.style.ts";

import { AvailableValueProgressRing } from "./available-value-progress-ring.component.tsx";

import type { AvailableValuesItemRefInterface } from "../interface/available-values-item-ref.interface.ts";
import type { OnEventFn } from "@rnw-community/shared";
import type { Ref } from "react";

const ReanimatedPressable = createAnimatedComponent(Pressable);

const PressAnimationDurationMs = 200;
const ReducedMotionHoldDurationMs = 400;
const InstantAnimationConfig = { duration: 0 };
const PressAnimationConfig = { duration: PressAnimationDurationMs };

interface Props {
  readonly value: number;
  readonly progress: number;
  readonly remaining: number;
  readonly canPress: boolean;
  readonly onSelect: OnEventFn<number>;
  readonly ref: Ref<AvailableValuesItemRefInterface>;
}

export const AvailableValuesItem = (props: Props) => {
  const { value, onSelect, progress, remaining, canPress, ref } = props;

  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const isMotionReduced = useReduceMotion();
  const digitTextStyle = useDigitTextStyle();

  const { error, sameValue } = theme.colors.board;
  const animated = useSharedValue(0);
  const isPressedCorrect = useSharedValue(true);
  const animatedStyles = useAnimatedStyle(() => {
    const shake = isPressedCorrect.value || isMotionReduced ? 0 : animated.value;

    return {
      backgroundColor: interpolateColor(
        animated.value,
        [0, 1],
        [theme.colors.surface.raised, isPressedCorrect.value ? sameValue : error],
      ),
      transform: [
        { translateX: interpolate(shake, [0, 0.5, 1], [0, -10, 10]) },
        { rotate: `${interpolate(shake, [0, 0.5, 1], [0, -20, 20])}deg` },
      ],
    };
  }, [error, sameValue, isMotionReduced, theme.colors.surface.raised]);

  const triggerAnimationFn = (isCorrect: boolean) => {
    isPressedCorrect.set(isCorrect);
    animated.set(
      isMotionReduced
        ? withSequence(
            withTiming(1, InstantAnimationConfig),
            withDelay(ReducedMotionHoldDurationMs, withTiming(0, InstantAnimationConfig)),
          )
        : withSequence(withTiming(1, PressAnimationConfig), withTiming(0, PressAnimationConfig)),
    );
  };

  useImperativeHandle(ref, () => ({
    triggerAnimation: triggerAnimationFn,
  }));

  const handlePress = () => {
    onSelect(value);
  };

  const isExhausted = progress >= DigitButtonExhaustedProgressConstant;
  const buttonStyles = [
    resolveUnistyleForAnimated(DigitButtonStyles.button),
    animatedStyles,
    cs(isExhausted, resolveUnistyleForAnimated(DigitButtonStyles.exhausted)),
  ];
  const textStyles = [styles.text, digitTextStyle, { color: theme.colors.numpad.text }];
  const isDisabled = !canPress || isExhausted;
  const digitAccessibilityLabel = t`Enter ${value}, ${plural(remaining, { one: "# left to place", other: "# left to place" })}`;
  const digitAccessibilityState = { disabled: isDisabled };

  return (
    <View style={DigitButtonStyles.container} testID={selectors.Root}>
      <ReanimatedPressable
        key={value}
        accessibilityLabel={digitAccessibilityLabel}
        accessibilityRole="button"
        accessibilityState={digitAccessibilityState}
        {...getWebButtonStateProps(digitAccessibilityState)}
        hitSlop={PanelControlConstant.hitSlop}
        style={buttonStyles}
        testID={`${selectors.Button}.${value}`}
        onPress={handlePress}
      >
        <AvailableValueProgressRing progress={progress} />
        <Text allowFontScaling={false} style={textStyles}>
          {value}
        </Text>
      </ReanimatedPressable>
    </View>
  );
};
