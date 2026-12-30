import { RadiusConstant, SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

export const ChallengeRaceStatusStyles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    borderRadius: RadiusConstant.pill,
    height: 26,
    justifyContent: "center",
    width: 26,
  },
  container: {
    alignItems: "center",
    flexDirection: "row",
    gap: SpacingConstant.sm,
  },
});
