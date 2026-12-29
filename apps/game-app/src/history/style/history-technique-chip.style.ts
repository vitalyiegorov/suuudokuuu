import { StyleSheet } from "react-native-unistyles";

export const HistoryTechniqueChipStyles = StyleSheet.create({
  chip: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  label: {
    fontWeight: "700",
    variants: {
      variant: {
        list: { fontSize: 11 },
        result: { fontSize: 15 },
      },
    },
  },
});
