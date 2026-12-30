import { StyleSheet } from "react-native-unistyles";

export const HomeScreenSectionHeaderStyles = StyleSheet.create((theme) => ({
  container: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.md,
    justifyContent: "space-between",
    marginVertical: -theme.spacing.sm,
    width: "100%",
  },
}));
