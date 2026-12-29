import { useLingui } from "@lingui/react/macro";
import { type Ref, memo, use, useImperativeHandle, useState, useSyncExternalStore } from "react";
import { Pressable } from "react-native";
import {
  createAnimatedComponent,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { isDefined } from "@rnw-community/shared";

import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { animationDurationConstant } from "../constant/animation-duration.constant.ts";
import { GameContext } from "../context/game.context.ts";
import { gameGetCellAccessibilityLabel } from "../util/game-get-cell-accessibility-label.util.ts";

import { FieldCellMistakeOutline } from "./field-cell-mistake-outline.component.tsx";
import { FieldCellSuccessOutline } from "./field-cell-success-outline.component.tsx";
import { FieldCellSuccessRing } from "./field-cell-success-ring.component.tsx";
import { FieldCellSurface } from "./field-cell-surface.component.tsx";

import type { FieldCellRefInterface } from "../interface/field-cell-ref.interface.ts";
import type { CellInterface } from "@suuudokuuu/generator";

const ReanimatedPressable = createAnimatedComponent(Pressable);
const instantAnimationConfig = { duration: 0 };
const successAnimationConfig = {
  duration: 3 * animationDurationConstant,
  easing: Easing.out(Easing.cubic),
};
const successHoldConfig = { duration: 3 * animationDurationConstant };
const mistakeAnimationConfig = { duration: 3 * animationDurationConstant, easing: Easing.linear };
const mistakeHoldConfig = { duration: 5 * animationDurationConstant };
const MistakeShakeDistance = 4;
const MistakeShakeAngle = 6 * Math.PI;
const SUCCESS_POP_PEAK = 1.25;
const SUCCESS_POP_INPUT = [0, 0.5, 1];
const SUCCESS_POP_OUTPUT = [1, SUCCESS_POP_PEAK, 1];

interface Props {
  readonly cellMargin: number;
  readonly cellSize: number;
  readonly comboAnimationGeneration: number;
  readonly onSelect: (cell?: CellInterface) => void;
  readonly position: Pick<CellInterface, "x" | "y">;
  readonly ref: Ref<FieldCellRefInterface>;
}

export const FieldCell = memo(function FieldCell(props: Props) {
  const { cellMargin, cellSize, comboAnimationGeneration, onSelect, position, ref } = props;
  const { x, y } = position;

  const { i18n } = useLingui();
  const { engine } = use(GameContext);

  const content = useSyncExternalStore(
    engine.subscribe,
    () => engine.getSnapshot().cellStates[y]?.[x]?.content,
  );
  const isMotionReduced = useReduceMotion();

  const [isSuccessPulsing, setIsSuccessPulsing] = useState(false);
  const [isMistakeShown, setIsMistakeShown] = useState(false);

  const successAnimation = useSharedValue(0);

  const mistakeAnimation = useSharedValue(0);

  const cellStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX:
          Math.sin(mistakeAnimation.value * MistakeShakeAngle) *
          (1 - mistakeAnimation.value) *
          MistakeShakeDistance,
      },
    ],
    zIndex: successAnimation.value > 0 || mistakeAnimation.value > 0 ? 2 : 0,
  }));
  const digitPopStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: isMotionReduced
          ? 1
          : interpolate(successAnimation.value, SUCCESS_POP_INPUT, SUCCESS_POP_OUTPUT),
      },
    ],
  }));

  useImperativeHandle(ref, () => ({
    triggerMistake: () => {
      setIsMistakeShown(true);
      mistakeAnimation.set(0);
      mistakeAnimation.set(
        withSequence(
          withTiming(1, isMotionReduced ? instantAnimationConfig : mistakeAnimationConfig),
          withTiming(1, mistakeHoldConfig),
          withTiming(0, instantAnimationConfig, (finished) => {
            if (finished === true) {
              scheduleOnRN(setIsMistakeShown, false);
            }
          }),
        ),
      );
    },
    triggerSuccess: () => {
      setIsMistakeShown(false);
      mistakeAnimation.set(0);
      setIsSuccessPulsing(true);
      successAnimation.set(
        withSequence(
          withTiming(1, isMotionReduced ? successHoldConfig : successAnimationConfig),
          withTiming(0, instantAnimationConfig, (finished) => {
            if (finished === true) {
              scheduleOnRN(setIsSuccessPulsing, false);
            }
          }),
        ),
      );
    },
  }));

  if (!isDefined(content)) {
    return null;
  }

  const handlePress = () => {
    const currentContent = engine.getSnapshot().cellStates[y]?.[x]?.content;

    onSelect(currentContent?.isActive === true ? undefined : currentContent?.cell);
  };

  const successMarker = isMotionReduced ? (
    <FieldCellSuccessOutline isActive={content.isActive} />
  ) : (
    <FieldCellSuccessRing animation={successAnimation} />
  );
  const cellAccessibilityState = { selected: content.isActive };

  return (
    <ReanimatedPressable
      accessibilityLabel={i18n._(gameGetCellAccessibilityLabel(content))}
      accessibilityRole="button"
      accessibilityState={cellAccessibilityState}
      {...getWebButtonStateProps(cellAccessibilityState)}
      onPress={handlePress}
      style={cellStyle}
      tabIndex={-1}
      testID={`CellSelectors.Cell.${y}-${x}`}
    >
      <FieldCellSurface
        cellMargin={cellMargin}
        cellSize={cellSize}
        comboAnimationGeneration={comboAnimationGeneration}
        digitPopStyle={digitPopStyle}
        position={position}
      >
        {isMistakeShown ? <FieldCellMistakeOutline /> : null}
        {isSuccessPulsing ? successMarker : null}
      </FieldCellSurface>
    </ReanimatedPressable>
  );
});
