import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

export const ImportScreenStyles = StyleSheet.create((theme, rt) => ({
  content: (isShortScreen: boolean) => ({
    alignItems: "center",
    alignSelf: "center",
    flexGrow: 1,
    justifyContent: "center",
    maxWidth: "100%",
    paddingVertical: isShortScreen ? theme.spacing.xs : theme.spacing.md,
  }),
  sourcesContent: (isShortScreen: boolean) => ({
    justifyContent: "flex-start",
    paddingHorizontal: theme.spacing.lg,
    paddingTop: isShortScreen ? theme.spacing.sm : 0,
    width: "100%",
  }),
  scroll: { flexGrow: 1, flexBasis: 0, flexShrink: 1, minHeight: 0 },
  statusSlot: {
    alignSelf: "stretch",
    flexShrink: 0,
    gap: theme.spacing.xs,
    paddingTop: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md,
  },
}));
