import { type Ref, use } from "react";
import {
  type GestureResponderEvent,
  type HostInstance,
  Pressable,
  type PressableProps,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { PressFeedbackContext } from "../context/press-feedback.context.ts";
import { ReduceMotionContext } from "../context/reduce-motion.context.ts";
import { AppPressableStyles as styles } from "../style/app-pressable.style.ts";

interface Props extends Omit<PressableProps, "style"> {
  readonly focusRing?: "inside" | "outside";
  readonly pressEffect?: "fade" | "shrink";
  readonly ref?: Ref<HostInstance>;
  readonly style?: StyleProp<ViewStyle>;
}

export const AppPressable = ({
  accessibilityState,
  focusRing = "outside",
  onPress,
  pressEffect = "fade",
  style,
  ...props
}: Props) => {
  const giveFeedback = use(PressFeedbackContext);
  const isReduceMotionEnabled = use(ReduceMotionContext);

  const isBusy = accessibilityState?.busy === true;
  const isDisabled = props.disabled === true || accessibilityState?.disabled === true;
  const stateStyle = isDisabled ? !isBusy && styles.disabled : styles.enabled;
  const getStyles = ({ pressed }: PressableStateCallbackType) => [
    styles[focusRing],
    stateStyle,
    style,
    pressed && !isDisabled && styles[isReduceMotionEnabled ? "fade" : pressEffect],
  ];

  const handlePress = (event: GestureResponderEvent) => {
    if (!isDisabled) {
      giveFeedback();
    }

    onPress?.(event);
  };

  return (
    <Pressable
      {...props}
      accessibilityState={accessibilityState}
      onPress={handlePress}
      style={getStyles}
    />
  );
};
