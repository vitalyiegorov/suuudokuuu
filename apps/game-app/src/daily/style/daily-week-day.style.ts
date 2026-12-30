import { CompactMaxFontSizeMultiplierConstant, SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

import { PageHorizontalPaddingConstant } from "../../@generic/constant/page-horizontal-padding.constant.ts";

const MaxCircleSize = 40;
const WeekLength = 7;
const StripInset = PageHorizontalPaddingConstant + SpacingConstant.sm;

const getCircleSize = (screenWidth: number): number =>
  Math.min(
    MaxCircleSize,
    Math.floor((screenWidth - StripInset * 2) / WeekLength) - SpacingConstant.sm,
  );

export const DailyWeekDayStyles = StyleSheet.create((theme, rt) => ({
  circle: {
    alignItems: "center",
    borderRadius: theme.radius.pill,
    height: getCircleSize(rt.screen.width),
    justifyContent: "center",
    width: getCircleSize(rt.screen.width),
  },
  column: {
    alignItems: "center",
    flex: 1,
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs / 2,
  },
  dayOfMonth: {
    fontVariant: ["tabular-nums"],
  },
  halo: {
    alignItems: "center",
    borderRadius: theme.radius.pill,
    borderWidth: theme.spacing.xs,
    height: getCircleSize(rt.screen.width) + theme.spacing.sm,
    justifyContent: "center",
    margin: -theme.spacing.xs,
    width: getCircleSize(rt.screen.width) + theme.spacing.sm,
  },
  link: {
    height: getCircleSize(rt.screen.width),
    position: "absolute",
    top:
      theme.text.captionStrong.lineHeight *
        Math.min(rt.fontScale, CompactMaxFontSizeMultiplierConstant) +
      theme.spacing.sm,
  },
  linkToNext: {
    end: 0,
    start: "50%",
  },
  linkToPrevious: {
    end: "50%",
    start: 0,
  },
  missedMark: {
    borderRadius: theme.radius.pill,
    bottom: 4,
    height: 2,
    position: "absolute",
    width: 10,
  },
  today: {
    borderWidth: 2.5,
  },
}));
