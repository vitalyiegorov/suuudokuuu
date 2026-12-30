import { StyleSheet } from "react-native-unistyles";

export const ChallengeModeSwitchStyles = StyleSheet.create((theme) => ({
  pressable: {
    borderRadius: theme.radius.pill,
    justifyContent: "center",
    minHeight: theme.control.sm,
  },
}));
