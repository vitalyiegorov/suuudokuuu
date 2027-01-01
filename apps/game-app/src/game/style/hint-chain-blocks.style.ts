import { StyleSheet } from "react-native-unistyles";

import { gameGetChainRowHeight } from "../util/game-get-chain-row-height.util.ts";

export const HintChainBlocksStyles = StyleSheet.create((theme, rt) => ({
  chain: {
    alignItems: "center",
    direction: "ltr",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  newestLinks: {
    flex: 1,
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    height: gameGetChainRowHeight(rt.fontScale),
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  link: {
    maxWidth: "100%",
    flexShrink: 1,
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  block: {
    flexShrink: 1,
    backgroundColor: theme.colors.surface.subtle,
    borderColor: theme.colors.accent,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  blockText: {
    color: theme.colors.surface.subtleText,
    fontVariant: ["tabular-nums"],
  },
  earlierBlock: {
    borderColor: theme.colors.surface.border,
  },
  contradiction: {
    maxWidth: "100%",
    flexShrink: 1,
    backgroundColor: theme.colors.danger,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  contradictionText: {
    color: theme.colors.dangerText,
  },
}));
