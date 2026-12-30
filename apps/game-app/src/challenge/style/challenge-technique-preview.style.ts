import { RadiusConstant, SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

export const ChallengeTechniquePreviewStyles = StyleSheet.create({
  bandsInset: {
    bottom: 0,
    left: 14,
    position: "absolute",
    right: 14,
    top: 0,
  },
  bar: {
    borderRadius: SpacingConstant.xs / 2,
    height: 15,
    width: 3,
  },
  captionRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: SpacingConstant.sm,
    justifyContent: "center",
  },
  container: {
    alignItems: "center",
    gap: SpacingConstant.md,
    width: "100%",
  },
  tick: {
    borderRadius: SpacingConstant.xs / 2,
    flex: 1,
  },
  track: {
    alignItems: "center",
    borderRadius: RadiusConstant.md,
    direction: "ltr",
    flexDirection: "row",
    gap: SpacingConstant.xs / 2,
    height: 52,
    overflow: "hidden",
    paddingHorizontal: SpacingConstant.md + SpacingConstant.xs / 2,
    width: "100%",
  },
});
