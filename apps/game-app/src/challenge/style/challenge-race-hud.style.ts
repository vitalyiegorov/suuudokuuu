import { appLayoutScreenIsWide } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

export const ChallengeRaceHudStyles = StyleSheet.create((theme, rt) => ({
  card: {
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    width: "100%",
  },
  container: {
    marginBottom: theme.spacing.sm + theme.spacing.xs / 2,
    paddingHorizontal: appLayoutScreenIsWide(rt.screen) ? 0 : theme.spacing.inset,
    width: "100%",
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm + theme.spacing.xs / 2,
    justifyContent: "space-between",
    minHeight: 30,
  },
}));
