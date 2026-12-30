import { StyleSheet } from "react-native-unistyles";

export const AppDividerStyles = StyleSheet.create((theme) => ({
  divider: {
    backgroundColor: theme.colors.surface.border,
    height: StyleSheet.hairlineWidth,
    variants: {
      inset: {
        both: { marginHorizontal: theme.spacing.inset },
        none: {},
        start: { marginStart: theme.spacing.inset },
      },
    },
  },
}));
