import { StyleSheet } from "react-native-unistyles";

export const SupportUkraineButtonStyles = StyleSheet.create((theme) => ({
  pressable: {
    alignItems: "flex-end",
    borderRadius: theme.radius.sm,
    height: theme.control.sm,
    justifyContent: "center",
    width: theme.control.sm,
  },
}));
