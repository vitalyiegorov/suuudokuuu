import { StyleSheet } from "react-native-unistyles";

const FlagWidth = 26;

export const SupportUkraineButtonStyles = StyleSheet.create((theme) => ({
  chip: { paddingStart: theme.spacing.md + FlagWidth + theme.spacing.sm },
  fadedChipShield: {
    bottom: 0,
    end: theme.control.sm,
    position: "absolute",
    start: 0,
    top: 0,
  },
  flagSpacer: { flex: 1 },
  flagTrack: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    flexDirection: "row",
    paddingStart: theme.spacing.md,
  },
  pressable: {
    alignItems: "flex-end",
    borderRadius: theme.radius.pill,
    height: theme.control.sm,
    justifyContent: "center",
    minWidth: theme.control.sm,
  },
}));
