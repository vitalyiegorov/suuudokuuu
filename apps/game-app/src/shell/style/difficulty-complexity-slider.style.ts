import { StyleSheet } from "react-native-unistyles";

const DifficultyComplexitySliderStaticStyles = {
  description: {
    flexShrink: 1,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "end",
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 14,
    justifyContent: "space-between",
    width: "100%",
  },
  labelRow: {
    height: 24,
    width: "100%",
  },
  optionLabel: {
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 14,
    textAlign: "center",
  },
  panel: {
    gap: 11,
    width: "100%",
  },
  sliderRail: {
    height: 40,
    justifyContent: "center",
    width: "100%",
  },
  sliderStop: (positionPercent: number) => ({
    borderRadius: 1,
    height: 12,
    left: `${positionPercent}%` as const,
    marginLeft: -1,
    position: "absolute" as const,
    top: 14,
    width: 2,
  }),
  sliderThumb: {
    borderRadius: 13,
    height: 26,
    left: 0,
    position: "absolute",
    padding: 4,
    top: 7,
    width: 26,
  },
  sliderThumbCore: {
    borderRadius: 9,
    flex: 1,
  },
} as const;

export const DifficultyComplexitySliderStyles = StyleSheet.create((theme) => ({
  ...DifficultyComplexitySliderStaticStyles,
  sliderFill: (insetPercent: number, isRightToLeft: boolean) => ({
    borderRadius: theme.radius.pill,
    height: 4,
    position: "absolute",
    top: 18,
    ...(isRightToLeft
      ? { right: `${insetPercent}%` as const }
      : { left: `${insetPercent}%` as const }),
  }),
  sliderTrack: (insetPercent: number) => ({
    borderRadius: theme.radius.pill,
    height: 4,
    left: `${insetPercent}%` as const,
    opacity: 0.35,
    position: "absolute",
    right: `${insetPercent}%` as const,
    top: 18,
  }),
  sliderWrap: {
    direction: "ltr",
    gap: theme.spacing.xs,
    width: "100%",
  },
  title: {
    fontSize: theme.typography.size.sm,
    fontWeight: "800",
    letterSpacing: 0,
    lineHeight: 18,
    textAlign: "start",
  },
}));
