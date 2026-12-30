import { type Ref, useImperativeHandle, useState } from "react";
import { Platform } from "react-native";
import {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { animationDurationConstant } from "../constant/animation-duration.constant.ts";

import type { FieldCellRefInterface } from "../interface/field-cell-ref.interface.ts";

const isAndroid = Platform.OS === "android";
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

export const useFieldCellFeedback = (ref: Ref<FieldCellRefInterface>) => {
  const isMotionReduced = useReduceMotion();

  const [isSuccessPulsing, setIsSuccessPulsing] = useState(false);
  const [isMistakeShown, setIsMistakeShown] = useState(false);

  const successAnimation = useSharedValue(0);

  const mistakeAnimation = useSharedValue(0);

  const cellStyle = useAnimatedStyle(() => {
    const raisedLevel = successAnimation.value > 0 || mistakeAnimation.value > 0 ? 2 : 0;

    return {
      transform: [
        {
          translateX:
            Math.sin(mistakeAnimation.value * MistakeShakeAngle) *
            (1 - mistakeAnimation.value) *
            MistakeShakeDistance,
        },
      ],
      ...(isAndroid ? { elevation: raisedLevel } : { zIndex: raisedLevel }),
    };
  });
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

  return {
    cellStyle,
    digitPopStyle,
    isMistakeShown,
    isMotionReduced,
    isSuccessPulsing,
    successAnimation,
  };
};
