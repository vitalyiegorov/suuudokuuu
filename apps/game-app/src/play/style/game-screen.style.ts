import {
  MaxFontSizeMultiplierConstant,
  SpacingConstant,
  TextStylesConstant,
} from "@suuudokuuu/theme";
import { appLayoutScreenIsWide } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

import { CompactScreenHeightConstant } from "../../@generic/constant/compact-screen-height.constant.ts";
import { GamePanelConstant } from "../../game/constant/game-panel.constant.ts";
import { gameGetChainRowHeight } from "../../game/util/game-get-chain-row-height.util.ts";
import { gameGetNumpadHeight } from "../../game/util/game-get-numpad-height.util.ts";

const getStackGap = (screenHeight: number): number =>
  screenHeight < CompactScreenHeightConstant ? SpacingConstant.xs : SpacingConstant.sm;

const spareNarrationLines = 2;

const getHintSpareHeight = (fontScale: number): number =>
  fontScale > 1
    ? gameGetChainRowHeight(fontScale) +
      SpacingConstant.xs +
      TextStylesConstant.label.lineHeight *
        spareNarrationLines *
        Math.min(fontScale, MaxFontSizeMultiplierConstant)
    : 0;

export const GameScreenStyles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: "stretch",
    flex: 1,
    flexDirection: "column",
    gap: getStackGap(rt.screen.height),
    justifyContent: "flex-start",
    overflow: "hidden",
    paddingBottom: Math.max(rt.insets.bottom, theme.spacing.sm) + theme.spacing.xs,
    paddingHorizontal: appLayoutScreenIsWide(rt.screen) ? theme.spacing.md : 0,
    paddingTop: theme.spacing.xs,
  },
  gameRow: (isReversed: boolean) => {
    const isWideLayout = appLayoutScreenIsWide(rt.screen);
    const wideGameRowFlexDirection = isReversed ? "row-reverse" : "row";

    return {
      alignItems: isWideLayout ? "center" : "stretch",
      flexDirection: isWideLayout ? wideGameRowFlexDirection : "column",
      flexGrow: 1,
      flexShrink: 1,
      gap: isWideLayout ? theme.spacing.lg : getStackGap(rt.screen.height),
      justifyContent: isWideLayout ? "center" : "flex-start",
      minHeight: 0,
    };
  },
  topBar: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexShrink: 0,
    gap: theme.spacing.md,
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
  },
  boardArea: {
    alignItems: "center",
    aspectRatio: appLayoutScreenIsWide(rt.screen) ? 1 : "auto",
    flexGrow: appLayoutScreenIsWide(rt.screen) ? 0 : 1,
    flexShrink: 1,
    height: appLayoutScreenIsWide(rt.screen) ? "100%" : "auto",
    justifyContent: "center",
    marginHorizontal: appLayoutScreenIsWide(rt.screen) ? 0 : 2,
    minHeight: 0,
    minWidth: 0,
  },
  boardSpacer: {
    flexGrow: 1,
    flexShrink: 1,
  },
  toolsSlot: (controlsHeight: number, canUseHint: boolean) => ({
    alignItems: "center",
    alignSelf: "stretch",
    flexShrink: 1,
    height: controlsHeight + (canUseHint ? getHintSpareHeight(rt.fontScale) : 0),
    justifyContent: "flex-end",
    minHeight: controlsHeight,
    paddingBottom: theme.spacing.sm,
  }),
  panelArea: (boardSize: number) => {
    const isWideLayout = appLayoutScreenIsWide(rt.screen);
    const widePanelAreaMaxHeight =
      boardSize > 0 ? Math.max(boardSize, GamePanelConstant.wideMinHeight) : "100%";

    return {
      alignSelf: "center",
      flexShrink: 0,
      gap: theme.spacing.sm,
      height: isWideLayout ? "100%" : gameGetNumpadHeight(rt.screen.width),
      justifyContent: isWideLayout ? "space-between" : "flex-start",
      maxHeight: isWideLayout ? widePanelAreaMaxHeight : "100%",
      paddingHorizontal: GamePanelConstant.horizontalPadding,
      width: isWideLayout ? GamePanelConstant.sideWidth : "100%",
    };
  },
  panelInputArea: {
    alignItems: "center",
    flexShrink: 1,
    gap: appLayoutScreenIsWide(rt.screen) ? theme.spacing.xl : theme.spacing.sm,
    justifyContent: "center",
    minHeight: 0,
  },
}));
