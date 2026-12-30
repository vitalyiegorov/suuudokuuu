import { StyleSheet } from "react-native-unistyles";

export const HomeScreenIntentSpotlightStyles = StyleSheet.create((theme) => ({
  card: { gap: theme.spacing.sm },
  chips: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  dismiss: { marginEnd: -theme.spacing.sm, marginVertical: -theme.spacing.xs },
  glyph: {
    alignItems: "center",
    backgroundColor: theme.colors.surface.raised,
    borderColor: theme.colors.surface.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  header: { alignItems: "center", flexDirection: "row", gap: theme.spacing.md },
  link: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginVertical: -theme.spacing.sm,
    minHeight: theme.control.sm,
  },
  title: { flex: 1 },
}));
