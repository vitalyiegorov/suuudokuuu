import { StyleSheet } from "react-native-unistyles";

import { DisclosureChevronSizeConstant } from "../../chrome/constant/disclosure-chevron-size.constant.ts";

export const HistoryDifficultiesStyles = StyleSheet.create((theme) => ({
  rows: { paddingVertical: theme.spacing.xs },
  columnLabel: { textTransform: "none" },
  columnLabels: {
    marginEnd: theme.spacing.sm + DisclosureChevronSizeConstant,
  },
}));
