import { StyleSheet } from "react-native-unistyles";

export const SettingsOptionLinkStyles = StyleSheet.create((theme) => ({
  trailing: { alignItems: "center", flexDirection: "row", gap: theme.spacing.sm },
  value: { maxWidth: theme.contentWidth.narrow, textAlign: "end" },
}));
