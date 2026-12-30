import { MaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { appLayoutScreenIsWide } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

import { gameGetHintMinHeight } from "../util/game-get-hint-min-height.util.ts";

import type { EdgeInsets } from "react-native-safe-area-context";

const hintPanelMaxWidth = 480;
const hintPanelWideNarrationMinHeight = 66;

const getWideNarrationMinHeight = (fontScale: number): number =>
  hintPanelWideNarrationMinHeight * Math.min(fontScale, MaxFontSizeMultiplierConstant);

export const HintPanelStyles = StyleSheet.create((theme, rt) => ({
  region: (controlsTop: number, availableHeight: number, insets: EdgeInsets) => {
    const isWideLayout = appLayoutScreenIsWide(rt.screen);

    const bottom = isWideLayout
      ? theme.control.md + theme.spacing.md
      : Math.max(insets.bottom, theme.spacing.md) +
        theme.spacing.md -
        (Math.max(rt.insets.bottom, theme.spacing.sm) + theme.spacing.xs);
    const controlsOffset = isWideLayout ? controlsTop : controlsTop + theme.spacing.md;
    const top = Math.min(
      controlsOffset,
      Math.max(0, availableHeight - bottom - gameGetHintMinHeight(rt.fontScale, rt.screen.height)),
    );

    return {
      bottom,
      justifyContent: "flex-start",
      left: isWideLayout ? 0 : insets.left + theme.spacing.md,
      position: "absolute",
      right: isWideLayout ? 0 : insets.right + theme.spacing.md,
      top,
      zIndex: 10,
    };
  },
  card: {
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.spacing.xs,
    minHeight: 0,
    padding: theme.spacing.md,
  },
  container: {
    alignSelf: "center",
    flexGrow: appLayoutScreenIsWide(rt.screen) ? 0 : 1,
    flexShrink: 1,
    minHeight: 0,
    borderCurve: "continuous",
    borderRadius: theme.radius.lg,
    maxWidth: hintPanelMaxWidth,
    overflow: "hidden",
    width: "100%",
  },
  dismiss: { marginEnd: -theme.spacing.md },
  page: {
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.spacing.sm,
    minHeight: appLayoutScreenIsWide(rt.screen) ? getWideNarrationMinHeight(rt.fontScale) : 0,
  },
  header: { alignItems: "center", flexDirection: "row", flexShrink: 0, gap: theme.spacing.sm },
  progress: {
    fontVariant: ["tabular-nums"],
    maxWidth: "40%",
    textAlign: "end",
  },
  titles: { flex: 1 },
  actions: {
    alignItems: "stretch",
    flexDirection: "column",
    flexShrink: 0,
    gap: theme.spacing.sm,
    marginTop: appLayoutScreenIsWide(rt.screen) ? theme.spacing.md : theme.spacing.xs,
  },
}));
