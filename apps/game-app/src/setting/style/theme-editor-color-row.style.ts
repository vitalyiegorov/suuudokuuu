import { StyleSheet } from "react-native-unistyles";

export const ThemeEditorColorRowStyles = StyleSheet.create((theme) => ({
  swatch: {
    borderColor: theme.colors.surface.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    height: 30,
    width: 46,
  },
}));
