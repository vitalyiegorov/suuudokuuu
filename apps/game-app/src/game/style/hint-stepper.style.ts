import { StyleSheet } from "react-native-unistyles";

import { gameGetHintFooterHeight } from "../util/game-get-hint-footer-height.util.ts";

const hintStepperButtonMinWidth = 80;

export const HintStepperStyles = StyleSheet.create((theme, rt) => ({
  stepperButton: {
    borderRadius: theme.radius.pill,
    height: gameGetHintFooterHeight(rt.fontScale),
    minWidth: hintStepperButtonMinWidth,
    ...(rt.fontScale > 1 && { flex: 1 }),
  },
  disabledButton: { opacity: 0.55 },
  stepperControls: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    justifyContent: "space-between",
  },
}));
