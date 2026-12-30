import { StyleSheet } from "react-native-unistyles";

export const AppPressableStyles = StyleSheet.create((theme) => ({
  disabled: { opacity: theme.state.disabledOpacity },
  enabled: {
    _web: { cursor: "pointer", _hover: { opacity: theme.state.hoverOpacity } },
  },
  fade: { opacity: theme.state.pressedOpacity },
  inside: {
    _web: {
      "_focus-visible": {
        outlineColor: theme.colors.ink,
        outlineOffset: -theme.state.focusRingWidth - theme.state.focusRingOffset,
        outlineStyle: "solid",
        outlineWidth: theme.state.focusRingWidth,
      },
    },
  },
  outside: {
    _web: {
      "_focus-visible": {
        outlineColor: theme.colors.ink,
        outlineOffset: theme.state.focusRingOffset,
        outlineStyle: "solid",
        outlineWidth: theme.state.focusRingWidth,
      },
    },
  },
  shrink: {
    opacity: theme.state.pressedOpacity,
    transform: [{ scale: theme.state.pressedScale }],
  },
}));
