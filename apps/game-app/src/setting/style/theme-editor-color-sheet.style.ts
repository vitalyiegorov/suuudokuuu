import { ScrimColorConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

export const ThemeEditorColorSheetStyles = StyleSheet.create((theme) => ({
  actions: { paddingHorizontal: theme.spacing.lg },
  backdrop: {
    alignItems: "center",
    backgroundColor: ScrimColorConstant,
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  card: { gap: theme.spacing.inset, maxWidth: 420, padding: 0, paddingBottom: theme.spacing.lg },
}));
