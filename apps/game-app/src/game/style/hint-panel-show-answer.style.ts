import { StyleSheet } from "react-native-unistyles";

export const HintPanelShowAnswerStyles = StyleSheet.create((_theme, rt) => ({
  button: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    ...(rt.fontScale <= 1 && { flex: 1 }),
  },
}));
