import { StyleSheet } from "react-native";

export const ChallengeStatTileStyles = StyleSheet.create({
  column: {
    alignItems: "center",
    flex: 1,
  },
  count: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    fontVariant: ["tabular-nums"],
    lineHeight: 16,
  },
  label: {
    alignSelf: "stretch",
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    letterSpacing: -0.1,
    lineHeight: 14,
    marginTop: 8,
    textAlign: "center",
  },
  tile: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 16,
    borderWidth: 1,
    height: 62,
    justifyContent: "center",
    width: 62,
  },
});
