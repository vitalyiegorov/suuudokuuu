import { SpacingConstant } from "@suuudokuuu/theme";
import { appLayoutScreenIsWide } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

import { CompactScreenHeightConstant } from "../../@generic/constant/compact-screen-height.constant.ts";
import { GamePanelConstant } from "../../game/constant/game-panel.constant.ts";

const ReplayScreenWidthMultiplier = 2;

const getStackGap = (screenHeight: number, regularGap: number): number =>
  screenHeight < CompactScreenHeightConstant ? SpacingConstant.sm : regularGap;

export const ReplayScreenStyles = StyleSheet.create((theme, rt) => ({
  container: {
    alignSelf: "center",
    flex: 1,
    flexDirection: "column",
    gap: theme.spacing.lg,
    maxWidth: theme.contentWidth.standard * ReplayScreenWidthMultiplier,
    paddingBottom: rt.insets.bottom + getStackGap(rt.screen.height, theme.spacing.lg),
    paddingHorizontal: theme.spacing.lg,
    paddingTop: getStackGap(rt.screen.height, theme.spacing.lg),
    width: "100%",
  },
  content: {
    flex: 1,
    flexDirection: appLayoutScreenIsWide(rt.screen) ? "row" : "column",
    gap: getStackGap(rt.screen.height, theme.spacing.xl),
  },
  fieldWrapper: {
    alignItems: "center",
    flexGrow: 1,
    flexShrink: 1,
    justifyContent: "center",
    minHeight: 0,
    minWidth: 0,
  },
  controlsColumn: {
    flexShrink: 0,
    gap: theme.spacing.lg,
    width: appLayoutScreenIsWide(rt.screen) ? GamePanelConstant.sideWidth : "100%",
  },
}));
