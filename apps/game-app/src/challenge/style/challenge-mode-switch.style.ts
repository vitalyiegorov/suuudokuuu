import { StyleSheet } from "react-native-unistyles";

export const ChallengeModeSwitchStyles = StyleSheet.create((theme) => ({
  chip: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
  },
}));
