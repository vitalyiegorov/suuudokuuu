import { StyleSheet } from "react-native-unistyles";

export const ImportSourcesStyles = StyleSheet.create((theme) => ({
  sources: { alignSelf: "stretch", gap: theme.spacing.lg },
  hero: {
    alignItems: "center",
    backgroundColor: theme.colors.ink,
    borderRadius: 24,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    minHeight: 160,
    justifyContent: "center",
  },
  compactHero: { padding: theme.spacing.sm, minHeight: 0 },
  title: {
    color: theme.colors.inkText,
    fontSize: theme.typography.size.xl,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    color: theme.colors.inkText,
    fontSize: theme.typography.size.md,
    textAlign: "center",
  },
  chips: { flexDirection: "row", gap: theme.spacing.sm },
  footerSlot: { alignItems: "center", gap: theme.spacing.xs, minHeight: 64 },
  footer: {
    color: theme.colors.text.hint,
    textAlign: "center",
    fontSize: theme.typography.size.sm,
  },
}));
