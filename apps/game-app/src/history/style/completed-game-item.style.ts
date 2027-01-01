import { hasLargeText } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

export const CompletedGameItemStyles = StyleSheet.create((theme, rt) => ({
  card: {
    gap: theme.spacing.md,
  },
  header: {
    alignItems: hasLargeText(rt.fontScale) ? "stretch" : "center",
    flexDirection: hasLargeText(rt.fontScale) ? "column" : "row",
    gap: theme.spacing.md,
    justifyContent: "space-between",
  },
  titleGroup: {
    flexBasis: hasLargeText(rt.fontScale) ? "auto" : 0,
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.spacing.xs / 2,
  },
}));
