import { StyleSheet } from "react-native-unistyles";

export const BoardLinesStyles = StyleSheet.create({
  layer: (layerInset: number) => ({
    elevation: 2,
    left: -layerInset,
    pointerEvents: "none",
    position: "absolute",
    top: -layerInset,
    zIndex: 2,
  }),
});
