import { StyleSheet } from "react-native-unistyles";

export const CatalogueStyles = StyleSheet.create((theme) => ({
  columns: { width: 132 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
  section: {
    backgroundColor: theme.colors.background,
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
  },
}));
