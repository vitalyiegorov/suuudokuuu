import { ContentWidthConstant, ScrimColorConstant, SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

const isFloatingSheet = (screenWidth: number): boolean =>
  screenWidth >= ContentWidthConstant.standard + SpacingConstant.xxl * 2;

export const SheetFrameStyles = StyleSheet.create((theme, rt) => ({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: ScrimColorConstant,
  },
  panel: {
    alignSelf: "center",
    borderBottomLeftRadius: isFloatingSheet(rt.screen.width) ? theme.radius.lg : 0,
    borderBottomRightRadius: isFloatingSheet(rt.screen.width) ? theme.radius.lg : 0,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    maxWidth: ContentWidthConstant.standard,
    outlineColor: theme.colors.surface.border,
    outlineStyle: "solid",
    outlineWidth: 1,
    overflow: "hidden",
    width: "100%",
  },
  root: {
    flex: 1,
    height: "100%",
    justifyContent: isFloatingSheet(rt.screen.width) ? "center" : "flex-end",
  },
}));
