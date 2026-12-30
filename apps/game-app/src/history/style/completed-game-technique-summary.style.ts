import { StyleSheet } from "react-native-unistyles";

const ResultRowMinHeight = 24;

export const CompletedGameTechniqueSummaryStyles = StyleSheet.create((theme) => ({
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
