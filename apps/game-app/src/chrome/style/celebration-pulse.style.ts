import { RadiusConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

export const CelebrationPulseStyles = StyleSheet.create({
  content: {
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    borderRadius: RadiusConstant.pill,
    position: "absolute",
  },
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
});
