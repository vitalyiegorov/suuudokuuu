import { StyleSheet } from "react-native-unistyles";

export const AppIconButtonStyles = StyleSheet.create((theme) => ({
  button: {
    variants: {
      size: {
        sm: { height: theme.control.sm, width: theme.control.sm },
        md: { height: theme.control.md, width: theme.control.md },
        lg: { height: theme.control.lg, width: theme.control.lg },
      },
    },
  },
}));
