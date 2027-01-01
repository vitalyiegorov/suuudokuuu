import { StyleSheet } from "react-native-unistyles";

const LargeTextTitleWidth = "85%";

export const AppChoiceItemStyles = StyleSheet.create((theme, rt) => ({
  detail: {
    textAlign: "center",
    variants: {
      isSelected: {
        false: { color: theme.colors.text.hint },
        true: { color: theme.colors.inkText },
      },
    },
  },
  item: {
    alignItems: "center",
    backgroundColor: theme.colors.surface.group,
    borderColor: theme.colors.surface.border,
    borderCurve: "continuous",
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    flexBasis: 0,
    flexGrow: 1,
    justifyContent: "center",
    minHeight: theme.control.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    variants: {
      isSelected: {
        false: {},
        true: { backgroundColor: theme.colors.ink, borderColor: theme.colors.ink },
      },
    },
  },
  tile: {
    borderRadius: theme.radius.md,
    minHeight: theme.control.lg,
    paddingHorizontal: theme.spacing.xs,
  },
  tileTitle: { maxWidth: rt.fontScale > 1 ? LargeTextTitleWidth : "100%" },
  title: {
    textAlign: "center",
    variants: {
      isSelected: {
        false: { color: theme.colors.text.primary },
        true: { color: theme.colors.inkText },
      },
    },
  },
}));
