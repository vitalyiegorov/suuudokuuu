import { StyleSheet } from "react-native-unistyles";

export const CompletedGameItemStyles = StyleSheet.create((theme) => ({
  card: {
    gap: theme.spacing.md,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.md,
    justifyContent: "space-between",
    width: "100%",
  },
  titleGroup: {
    flex: 1,
    gap: theme.spacing.xs / 2,
  },
}));
