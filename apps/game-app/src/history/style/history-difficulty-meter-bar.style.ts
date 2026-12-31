import { StyleSheet } from "react-native-unistyles";

export const HistoryDifficultyMeterBarStyles = StyleSheet.create((theme) => ({
  bar: {
    backgroundColor: theme.colors.text.primary,
    borderRadius: theme.radius.pill,
    opacity: theme.state.disabledOpacity,
    width: 3,
  },
  filledBar: { opacity: 1 },
}));
