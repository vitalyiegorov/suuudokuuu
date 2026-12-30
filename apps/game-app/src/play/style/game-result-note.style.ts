import { StyleSheet } from "react-native-unistyles";

export const GameResultNoteStyles = StyleSheet.create((theme) => ({
  note: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  text: {
    flexShrink: 1,
    textAlign: "center",
  },
}));
