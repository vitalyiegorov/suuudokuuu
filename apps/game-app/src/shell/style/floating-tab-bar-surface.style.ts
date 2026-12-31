import { RadiusConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

const FloatingTabBarMaxWidth = 420;

export const FloatingTabBarSurfaceStyles = StyleSheet.create({
  pill: {
    borderCurve: "continuous",
    borderRadius: RadiusConstant.pill,
    borderWidth: 1,
    maxWidth: FloatingTabBarMaxWidth,
    overflow: "hidden",
    padding: 0,
    width: "100%",
  },
});
