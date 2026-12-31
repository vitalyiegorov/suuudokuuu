import { StyleSheet } from "react-native-unistyles";

export const ImportCellPadStyles = StyleSheet.create((theme) => ({
  pad: { width: "100%" },
  row: (height: number) => ({
    alignItems: "center",
    direction: "ltr",
    flexDirection: "row",
    height,
    justifyContent: "space-between",
    width: "100%",
  }),
  circle: {
    alignItems: "center",
    borderRadius: theme.radius.pill,
    borderWidth: 2,
    inset: theme.spacing.xs / 2,
    justifyContent: "center",
    position: "absolute",
  },
}));
