import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { getCellKey } from "@suuudokuuu/field-core";
import { resolveUnistyleForAnimated } from "@suuudokuuu/ui";
import { use } from "react";
import {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";

import { isDefined } from "@rnw-community/shared";

import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { CandidateInputItemSelectorsEnum as selectors } from "../enum/candidate-input-item-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { CandidateInputItemStyles as styles } from "../style/candidate-input-item.style.ts";

import { DigitKey } from "./digit-key.component.tsx";

import type { OnEventFn } from "@rnw-community/shared";

const selectionFillAnimationDurationMs = 90;
const selectionReleaseAnimationDurationMs = 40;
const selectionInstantAnimationDurationMs = 0;

interface Props {
  readonly value: number;
  readonly isExhausted: boolean;
  readonly remaining: number;
  readonly canPress: boolean;
  readonly onSelect: OnEventFn<number>;
}

export const CandidateInputItem = (props: Props) => {
  const { value, onSelect, isExhausted, remaining, canPress } = props;

  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const { candidates, selectedCell } = useGameSnapshot();

  const isMotionReduced = useReduceMotion();

  const isSelected =
    isDefined(selectedCell) && (candidates[getCellKey(selectedCell)] ?? []).includes(value);
  const selectedAnimationDuration = isSelected
    ? selectionFillAnimationDurationMs
    : selectionReleaseAnimationDurationMs;
  const selectionAnimationDuration = isMotionReduced
    ? selectionInstantAnimationDurationMs
    : selectedAnimationDuration;

  const selectionAnimation = useDerivedValue(() =>
    withTiming(isSelected ? 1 : 0, { duration: selectionAnimationDuration }),
  );

  const animatedStyles = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      selectionAnimation.value,
      [0, 1],
      [theme.colors.candidate.fill, theme.colors.candidate.fillSelected],
    ),
  }));

  const handlePress = () => {
    onSelect(value);
  };

  const buttonStyles = [
    resolveUnistyleForAnimated(styles.button),
    {
      borderColor: isSelected ? theme.colors.candidate.borderSelected : theme.colors.surface.border,
    },
    animatedStyles,
  ];
  const textColor = isSelected ? theme.colors.candidate.textSelected : theme.colors.candidate.text;
  const isDisabled = !canPress || isExhausted;
  const noteAccessibilityLabel = t`Note ${value}, ${plural(remaining, { one: "# left to place", other: "# left to place" })}`;
  const noteAccessibilityState = { checked: isSelected, disabled: isDisabled };

  return (
    <DigitKey
      accessibilityLabel={noteAccessibilityLabel}
      accessibilityRole="togglebutton"
      accessibilityState={noteAccessibilityState}
      containerTestID={selectors.Root}
      isDimmed={isExhausted}
      label={value}
      onPress={handlePress}
      style={buttonStyles}
      testID={`${selectors.Button}.${value}`}
      textColor={textColor}
    />
  );
};
