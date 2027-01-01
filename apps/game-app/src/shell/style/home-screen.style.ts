import { hasLargeText } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { getRowTrailingWidth } from "../../chrome/util/get-row-trailing-width.util.ts";

const BestRunMetricsWidth = 168;

export const HomeScreenStyles = StyleSheet.create((theme, rt) => ({
  bestRun: { paddingHorizontal: 0, paddingVertical: theme.spacing.sm },
  bestRunMetrics: (layoutWidth: number) => ({
    width: hasLargeText(rt.fontScale) ? getRowTrailingWidth(layoutWidth, 0) : BestRunMetricsWidth,
  }),
  contentStack: {
    gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.md : theme.spacing.lg,
    justifyContent: rt.screen.width > theme.contentWidth.standard ? "center" : "flex-end",
    paddingBottom: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.md : 0,
  },
  fieldGroup: { gap: theme.spacing.sm, width: "100%" },
  playActions: {
    alignItems: "stretch",
    gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md,
    paddingTop: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.xs : theme.spacing.sm,
    width: "100%",
  },
  setupSection: {
    gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md,
    width: "100%",
  },
}));
