import { ControlSizeConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

export const ImportScreenStyles = StyleSheet.create((theme, rt) => ({
  content: (isShortScreen: boolean) => ({
    alignItems: "center",
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: isShortScreen ? theme.spacing.xs : theme.spacing.md,
  }),
  sourcesContent: (isShortScreen: boolean) => ({
    justifyContent: "flex-start",
    paddingHorizontal: theme.spacing.lg,
    paddingTop: isShortScreen ? theme.spacing.sm : 0,
  }),
  scroll: { flexGrow: 1, flexBasis: 0, flexShrink: 1, minHeight: 0 },
  cellKind: {
    justifyContent: "center",
    marginTop: "auto",
    minHeight: ControlSizeConstant.sm,
  },
  wideReview: { flexDirection: "row", gap: theme.spacing.xl },
  wideControls: { gap: theme.spacing.md, justifyContent: "flex-end" },
  statusSlot: {
    flexShrink: 0,
    gap: theme.spacing.xs,
    maxWidth: "100%",
    paddingTop: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md,
  },
}));
