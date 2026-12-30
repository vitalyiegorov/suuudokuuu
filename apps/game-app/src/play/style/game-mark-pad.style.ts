import { StyleSheet } from "react-native-unistyles";

import type { GameMarkPadLayoutInterface } from "../interface/game-mark-pad-layout.interface.ts";

export const GameMarkPadStyles = StyleSheet.create((theme) => ({
  frame: {
    alignItems: "center",
    backgroundColor: theme.colors.surface.raised,
    borderColor: theme.colors.surface.border,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    justifyContent: "center",
    minHeight: theme.control.sm,
    overflow: "hidden",
  },
  pad: (
    { groupGap, hasDoneRow, height, isSingleRow, width }: GameMarkPadLayoutInterface,
    isPadHidden: boolean,
  ) => ({
    alignSelf: "center",
    direction: "ltr",
    flexDirection: isSingleRow ? "row" : "column",
    gap: groupGap,
    height,
    justifyContent: hasDoneRow ? "center" : "flex-start",
    opacity: isPadHidden ? 0 : 1,
    width,
  }),
  group: ({ gap, groupWidth, hasDoneRow }: GameMarkPadLayoutInterface) => ({
    flexDirection: "row",
    flexWrap: hasDoneRow ? "wrap" : "nowrap",
    gap,
    width: groupWidth,
  }),
  swatchGroup: ({ swatchGroupWidth }: GameMarkPadLayoutInterface) => ({
    width: swatchGroupWidth,
  }),
  button: ({ buttonHeight, gap, groupWidth, hasDoneRow }: GameMarkPadLayoutInterface) => ({
    borderRadius: theme.radius.pill,
    flexBasis: hasDoneRow ? (groupWidth - gap) / 2 : "auto",
    flexGrow: 1,
    flexShrink: 0,
    height: buttonHeight,
    minWidth: buttonHeight,
    paddingHorizontal: theme.spacing.xs,
  }),
  clearAllButton: {
    flexShrink: 1,
  },
  doneButton: ({ hasDoneRow }: GameMarkPadLayoutInterface) => ({
    flexBasis: hasDoneRow ? "100%" : "auto",
  }),
}));
