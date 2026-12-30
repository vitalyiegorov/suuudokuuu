import { StyleSheet } from "react-native-unistyles";

export const AppActionBarStyles = StyleSheet.create((theme) => ({
  bar: { alignItems: "center", flexDirection: "row", gap: theme.spacing.md, width: "100%" },
  main: { alignItems: "stretch", flex: 1 },
  side: { alignItems: "center", justifyContent: "center", width: theme.control.md },
}));
