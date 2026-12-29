import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

export const GameResultHeroStyles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  descriptorPill: {
    backgroundColor: theme.colors.background,
    borderCurve: "continuous",
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: "100%",
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  descriptorRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    maxWidth: "100%",
  },
  descriptorText: {
    fontSize: 15,
    fontWeight: "900",
    lineHeight: 20,
    textAlign: "center",
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    lineHeight: 16,
    marginTop: 4,
    textAlign: "center",
    textTransform: "uppercase",
  },
  icon: {
    alignItems: "center",
    backgroundColor: theme.colors.surface.group,
    borderRadius: 36,
    display: rt.screen.height < ShortScreenHeightConstant ? "none" : "flex",
    height: 72,
    justifyContent: "center",
    width: 72,
  },
  title: {
    fontSize: 30,
    letterSpacing: -0.8,
    marginBottom: 0,
  },
  value: {
    fontSize: 64,
    fontVariant: ["tabular-nums"],
    fontWeight: "900",
    lineHeight: 70,
    textAlign: "center",
  },
}));
