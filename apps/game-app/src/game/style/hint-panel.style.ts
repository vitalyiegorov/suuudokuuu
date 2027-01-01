import {
  CompactMaxFontSizeMultiplierConstant,
  MaxFontSizeMultiplierConstant,
} from "@suuudokuuu/theme";
import { appLayoutScreenIsWide } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

import { gameGetHintMinHeight } from "../util/game-get-hint-min-height.util.ts";
import { gameGetHintSpacing } from "../util/game-get-hint-spacing.util.ts";

import type { EdgeInsets } from "react-native-safe-area-context";

const hintPanelMaxWidth = 480;
const hintPanelWideNarrationMinHeight = 76;

const getWideNarrationMinHeight = (fontScale: number): number =>
  hintPanelWideNarrationMinHeight * Math.min(fontScale, MaxFontSizeMultiplierConstant);

export const HintPanelStyles = StyleSheet.create((theme, rt) => ({
  region: (
    controlsTop: number,
    availableHeight: number,
    insets: Pick<EdgeInsets, "left" | "right">,
  ) => {
    const isWideLayout = appLayoutScreenIsWide(rt.screen);
    const spacing = gameGetHintSpacing(rt.screen.height);
    const bottom = isWideLayout
      ? theme.control.md + theme.spacing.md
      : Math.max(rt.insets.bottom, spacing) +
        spacing -
        (Math.max(rt.insets.bottom, theme.spacing.sm) + theme.spacing.xs);
    const controlsOffset = isWideLayout ? controlsTop : controlsTop + spacing;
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
  card: (screenHeight: number) => ({
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.spacing.xs,
    minHeight: 0,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: gameGetHintSpacing(screenHeight),
  }),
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
  counters: (isOneLine: boolean) => ({
    columnGap: theme.spacing.xs,
    flexDirection: "row",
    flexWrap: "wrap",
    ...(isOneLine && {
      height:
        theme.text.captionStrong.lineHeight *
          Math.min(rt.fontScale, CompactMaxFontSizeMultiplierConstant) +
        theme.spacing.sm * 2,
      marginVertical: -theme.spacing.sm,
      overflow: "hidden",
      paddingVertical: theme.spacing.sm,
      rowGap: theme.spacing.sm,
    }),
  }),
  dismiss: { marginEnd: -theme.spacing.md },
  page: {
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.spacing.sm,
    minHeight: appLayoutScreenIsWide(rt.screen) ? getWideNarrationMinHeight(rt.fontScale) : 0,
  },
  header: { alignItems: "center", flexDirection: "row", flexShrink: 0, gap: theme.spacing.sm },
  progress: { fontVariant: ["tabular-nums"] },
  titles: { flex: 1 },
  actions: {
    alignItems: "stretch",
    flexDirection: "column",
    flexShrink: 0,
    gap: theme.spacing.sm,
    marginTop: appLayoutScreenIsWide(rt.screen) ? theme.spacing.md : theme.spacing.xs,
  },
}));
