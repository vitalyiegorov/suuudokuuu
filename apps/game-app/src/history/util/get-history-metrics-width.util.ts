import { SpacingConstant } from "@suuudokuuu/theme";
import { hasLargeText } from "@suuudokuuu/ui";

import { getRowTrailingWidth } from "../../chrome/util/get-row-trailing-width.util.ts";

const MetricsWidth = 152;
const NarrowMetricsWidth = 132;
const NarrowScreenWidth = 390;
const MaxLayoutShare = 0.42;

export const getHistoryMetricsWidth = (layoutWidth: number, fontScale: number): number =>
  hasLargeText(fontScale)
    ? getRowTrailingWidth(layoutWidth, SpacingConstant.inset)
    : Math.min(
        layoutWidth * MaxLayoutShare,
        (layoutWidth < NarrowScreenWidth ? NarrowMetricsWidth : MetricsWidth) *
          Math.max(fontScale, 1),
      );
