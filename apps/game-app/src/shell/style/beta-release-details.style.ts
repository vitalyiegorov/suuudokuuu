import { StyleSheet } from "react-native-unistyles";

export const BetaReleaseDetailsStyles = StyleSheet.create((theme) => ({
  card: { gap: theme.spacing.lg },
  checksum: { flexShrink: 1, width: "100%" },
  checksumGroup: { gap: theme.spacing.xs, minWidth: 0, width: "100%" },
  commitButton: { alignSelf: "flex-start" },
  metadata: { gap: theme.spacing.xs },
  section: { gap: theme.spacing.sm, minWidth: 0, width: "100%" },
}));
