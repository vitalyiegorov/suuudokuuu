import { StyleSheet } from "react-native-unistyles";

const OptionLabelFontSize = 12;

export const DifficultyComplexitySliderStyles = StyleSheet.create((theme) => ({
  description: { flexShrink: 1, textAlign: "end" },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: theme.spacing.md,
    justifyContent: "space-between",
    width: "100%",
  },
  headerWithTrailing: { alignItems: "center", marginVertical: -theme.spacing.md },
  labelRow: {
    height: 24,
    width: "100%",
  },
  optionLabel: { fontSize: OptionLabelFontSize, textAlign: "center" },
  panel: (isShortScreen: boolean) => ({
    gap: isShortScreen ? theme.spacing.xs : theme.spacing.md,
    width: "100%",
  }),
  sliderFill: (insetPercent: number, isRightToLeft: boolean) => ({
    borderRadius: theme.radius.pill,
    height: 4,
    position: "absolute",
    top: 18,
    ...(isRightToLeft
      ? { right: `${insetPercent}%` as const }
      : { left: `${insetPercent}%` as const }),
  }),
  sliderRail: {
    height: 40,
    justifyContent: "center",
    width: "100%",
  },
  sliderStop: (positionPercent: number) => ({
    borderRadius: theme.radius.pill,
    height: 12,
    left: `${positionPercent}%` as const,
    position: "absolute" as const,
    top: 14,
    transform: [{ translateX: -1 }],
    width: 2,
  }),
  sliderThumb: {
    borderRadius: theme.radius.pill,
    height: 26,
    left: 0,
    position: "absolute",
    padding: theme.spacing.xs,
    top: 7,
    width: 26,
  },
  sliderThumbCore: {
    borderRadius: theme.radius.pill,
    flex: 1,
  },
  sliderTrack: (insetPercent: number) => ({
    backgroundColor: theme.colors.text.primary,
    borderRadius: theme.radius.pill,
    height: 4,
    left: `${insetPercent}%` as const,
    opacity: theme.state.disabledOpacity,
    position: "absolute",
    right: `${insetPercent}%` as const,
    top: 18,
  }),
  sliderWrap: {
    direction: "ltr",
    width: "100%",
  },
}));
