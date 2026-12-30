import { RadiusConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

export const ChallengeRaceTimelineStyles = StyleSheet.create({
  baselineLayer: {
    bottom: 0,
    left: 8,
    position: "absolute",
    right: 8,
    top: 0,
  },
  fill: {
    borderRadius: RadiusConstant.pill,
    height: 2,
    left: 0,
    marginTop: -1,
    opacity: 0.28,
    position: "absolute",
    top: "50%",
  },
  gap: {
    borderRadius: RadiusConstant.pill,
    height: 3,
    marginTop: -1.5,
    opacity: 0.85,
    position: "absolute",
    top: "50%",
  },
  overlay: {
    bottom: 0,
    left: 8,
    position: "absolute",
    right: 8,
    top: 0,
  },
  playerDot: {
    borderRadius: RadiusConstant.pill,
    borderWidth: 2.5,
    height: 13,
    marginLeft: -6.5,
    marginTop: -6.5,
    position: "absolute",
    top: "50%",
    width: 13,
  },
});
