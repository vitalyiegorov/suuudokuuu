import { use, useEffect } from "react";
import { View } from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useUnistyles } from "react-native-unistyles";

import { AppPressable } from "../../press/component/app-pressable.component.tsx";
import { ReduceMotionContext } from "../../press/context/reduce-motion.context.ts";
import { APP_TOGGLE_SIZE } from "../constant/app-toggle-size.constant.ts";
import { AppToggleStyles as styles } from "../style/app-toggle.style.ts";
import { resolveUnistyleForAnimated } from "../util/resolve-unistyle-for-animated.util.ts";

const AppToggleOffKnobScale = 20 / APP_TOGGLE_SIZE.KNOB;
const AppToggleKnobTravel =
  APP_TOGGLE_SIZE.TRACK_WIDTH - APP_TOGGLE_SIZE.KNOB - APP_TOGGLE_SIZE.KNOB_INSET * 2;
const AppToggleSpringConfig = { dampingRatio: 0.85, duration: 220 };

const AppToggleOffTrackOpacity = 0.14;
const AppToggleOffKnobOpacity = 0.58;

interface Props {
  readonly accessibilityLabel: string;
  readonly disabled?: boolean;
  readonly onValueChange: (value: boolean) => void;
  readonly testID?: string | undefined;
  readonly value: boolean;
}

export const AppToggle = ({
  accessibilityLabel,
  disabled = false,
  onValueChange,
  testID,
  value,
}: Props) => {
  const { theme } = useUnistyles();
  const isReduceMotionEnabled = use(ReduceMotionContext);
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    const targetProgress = value ? 1 : 0;

    progress.set(
      isReduceMotionEnabled ? targetProgress : withSpring(targetProgress, AppToggleSpringConfig),
    );
  }, [value, isReduceMotionEnabled, progress]);

  const handlePress = () => {
    onValueChange(!value);
  };

  const knobOffColor = theme.colors.text.primary;
  const knobOnColor = theme.colors.background;
  const trackFillAnimatedStyles = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [AppToggleOffTrackOpacity, 1]),
  }));
  const knobAnimatedStyles = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [knobOffColor, knobOnColor]),
    opacity: interpolate(progress.value, [0, 1], [AppToggleOffKnobOpacity, 1]),
    transform: [{ scale: interpolate(progress.value, [0, 1], [AppToggleOffKnobScale, 1]) }],
  }));
  const knobTravelAnimatedStyles = useAnimatedStyle(() => ({
    width: interpolate(progress.value, [0, 1], [0, AppToggleKnobTravel]),
  }));
  const trackFillStyles = [
    resolveUnistyleForAnimated(styles.trackFill),
    { backgroundColor: knobOffColor },
    trackFillAnimatedStyles,
  ];
  const knobStyles = [resolveUnistyleForAnimated(styles.knob), knobAnimatedStyles];
  const accessibilityState = { checked: value, disabled };

  return (
    <AppPressable
      aria-checked={value}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="switch"
      disabled={disabled}
      accessibilityState={accessibilityState}
      onPress={handlePress}
      pressEffect="shrink"
      style={styles.pressable}
      testID={testID}
    >
      <View style={styles.track}>
        <Animated.View style={trackFillStyles} />
        <Animated.View style={knobTravelAnimatedStyles} />
        <Animated.View style={knobStyles} />
      </View>
    </AppPressable>
  );
};
