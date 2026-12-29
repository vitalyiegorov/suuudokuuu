import { StyleSheet } from "react-native-unistyles";

const ResultRowMinHeight = 24;

export const CompletedGameTechniqueSummaryStyles = StyleSheet.create((theme) => ({
  caption: {
    color: theme.colors.text.hint,
    fontSize: 15,
    fontWeight: "600",
  },
  hintSummary: {
    color: theme.colors.text.hint,
    fontSize: theme.typography.size.xs,
    fontWeight: "700",
    lineHeight: 16,
    textAlign: "start",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: theme.spacing.md,
    rowGap: theme.spacing.xs,
    variants: {
      variant: {
        list: { justifyContent: "flex-start" },
        result: { justifyContent: "center", minHeight: ResultRowMinHeight },
      },
    },
    width: "100%",
  },
}));
