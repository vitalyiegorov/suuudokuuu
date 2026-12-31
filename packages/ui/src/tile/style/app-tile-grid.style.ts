import { StyleSheet } from "react-native-unistyles";

export const AppTileGridStyles = StyleSheet.create((theme) => ({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    rowGap: theme.spacing.md,
    width: "100%",
  },
}));
