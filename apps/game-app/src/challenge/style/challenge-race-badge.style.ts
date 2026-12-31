import { RadiusConstant, SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

export const ChallengeRaceBadgeStyles = StyleSheet.create({
  badge: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: RadiusConstant.pill,
    borderWidth: 1,
    flexDirection: "row",
    flexShrink: 1,
    gap: SpacingConstant.sm,
    maxWidth: "100%",
    paddingStart: SpacingConstant.xs + SpacingConstant.xs / 2,
    paddingEnd: SpacingConstant.md,
    paddingVertical: SpacingConstant.xs / 2,
  },
  highDrawnLabel: { transform: [{ translateY: "8%" }] },
  label: { flexShrink: 1 },
});
