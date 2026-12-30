import { RadiusConstant, SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

export const ChallengeTimelineTrackStyles = StyleSheet.create({
  track: {
    alignItems: "center",
    direction: "ltr",
    flexDirection: "row",
    gap: SpacingConstant.xs / 2,
    height: 28,
    paddingHorizontal: SpacingConstant.sm,
    position: "relative",
    width: "100%",
  },
  baseline: {
    borderRadius: RadiusConstant.pill,
    height: 1.5,
    left: 8,
    marginTop: -0.75,
    opacity: 0.13,
    position: "absolute",
    right: 8,
    top: "50%",
  },
  tick: {
    borderRadius: SpacingConstant.xs / 2,
    flex: 1,
  },
  awayTick: {
    alignSelf: "stretch",
    borderRadius: SpacingConstant.xs / 2,
    flex: 1,
    opacity: 0.16,
  },
});
