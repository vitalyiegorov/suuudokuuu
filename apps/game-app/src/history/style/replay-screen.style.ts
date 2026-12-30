import { appLayoutScreenIsWide } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

import { GamePanelConstant } from "../../game/constant/game-panel.constant.ts";

const ReplayScreenWidthMultiplier = 2;

export const ReplayScreenStyles = StyleSheet.create((theme, rt) => ({
  container: {
    alignSelf: "center",
    flex: 1,
    flexDirection: "column",
    gap: theme.spacing.lg,
    maxWidth: theme.contentWidth.standard * ReplayScreenWidthMultiplier,
    paddingBottom: rt.insets.bottom + theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    width: "100%",
  },
  content: {
    flex: 1,
    flexDirection: appLayoutScreenIsWide(rt.screen) ? "row" : "column",
    gap: theme.spacing.xl,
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
