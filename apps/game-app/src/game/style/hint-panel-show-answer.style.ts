import { StyleSheet } from "react-native-unistyles";

export const HintPanelShowAnswerStyles = StyleSheet.create((theme, rt) => ({
  button: {
    justifyContent: "center",
    minHeight: 44,
    ...(rt.fontScale <= 1 && { flex: 1 }),
  },
  text: {
    color: theme.colors.surface.raisedText,
    fontSize: theme.typography.size.sm,
    fontWeight: "700",
    lineHeight: 18,
    textAlign: "center",
  },
}));
