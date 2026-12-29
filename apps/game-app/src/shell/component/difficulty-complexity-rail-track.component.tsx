import { resolveUnistyleForAnimated } from "@suuudokuuu/ui";
import { use } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

import { Difficulties } from "../../@generic/constant/difficulties.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DifficultyComplexitySliderStyles as styles } from "../style/difficulty-complexity-slider.style.ts";

import type { SharedValue } from "react-native-reanimated";

const DifficultyComplexitySliderThumbRadius = 13;
const FirstStopFraction = 0.5 / Difficulties.length;
const FirstStopPercent = FirstStopFraction * 100;

interface Props {
  readonly difficultyProgressValue: SharedValue<number>;
  readonly isRightToLeft: boolean;
  readonly railWidth: number;
}

export const DifficultyComplexityRailTrack = ({
  difficultyProgressValue,
  isRightToLeft,
  railWidth,
}: Props) => {
  const { theme } = use(ThemeContext);

  const sliderTrackStyles = [
    styles.sliderTrack(FirstStopPercent),
    { backgroundColor: theme.colors.text.primary },
  ];
  const sliderFillAnimatedStyles = useAnimatedStyle(() => ({
    width: Math.max(0, difficultyProgressValue.value - FirstStopFraction) * railWidth,
  }));
  const sliderFillStyles = [
    resolveUnistyleForAnimated(styles.sliderFill(FirstStopPercent, isRightToLeft)),
    { backgroundColor: theme.colors.text.primary },
    sliderFillAnimatedStyles,
  ];
  const sliderThumbAnimatedStyles = useAnimatedStyle(() => ({
    opacity: railWidth > 0 ? 1 : 0,
    transform: [
      {
        translateX:
          (isRightToLeft ? 1 - difficultyProgressValue.value : difficultyProgressValue.value) *
            railWidth -
          DifficultyComplexitySliderThumbRadius,
      },
    ],
  }));
  const sliderThumbStyles = [
    resolveUnistyleForAnimated(styles.sliderThumb),
    { backgroundColor: theme.colors.background },
    sliderThumbAnimatedStyles,
  ];

  const sliderThumbCoreStyles = [
    styles.sliderThumbCore,
    { backgroundColor: theme.colors.text.primary },
  ];

  return (
    <>
      <View style={sliderTrackStyles} />
      {Difficulties.map((stopDifficulty, stopIndex) => {
        const stopStyles = [
          styles.sliderStop(((stopIndex + 0.5) / Difficulties.length) * 100),
          { backgroundColor: theme.colors.text.hint },
        ];

        return <View key={stopDifficulty} style={stopStyles} />;
      })}
      <Animated.View style={sliderFillStyles} />
      <Animated.View style={sliderThumbStyles}>
        <View style={sliderThumbCoreStyles} />
      </Animated.View>
    </>
  );
};
