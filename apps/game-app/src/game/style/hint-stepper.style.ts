import { StyleSheet } from "react-native-unistyles";

const hintStepperButtonMinWidth = 72;

export const HintStepperStyles = StyleSheet.create((theme, rt) => ({
  stepperButton: {
    minWidth: hintStepperButtonMinWidth,
    paddingVertical: 0,
    ...(rt.fontScale > 1 && { flex: 1 }),
  },
  stepperControls: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    justifyContent: "space-between",
  },
}));
