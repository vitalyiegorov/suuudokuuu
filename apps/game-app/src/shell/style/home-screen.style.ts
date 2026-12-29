import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

const HomeScreenContentStackCompactGap = 28;
const HomeScreenSetupSectionGap = 15;

const NarrowScreenWidth = 375;
const OptionDescriptionFontSize = 12;
const OptionDescriptionNarrowFontSize = 11;

const HomeScreenStaticStyles = {
  bestRun: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    justifyContent: "space-between",
    paddingVertical: 8,
    width: "100%",
  },
  bestRunLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "start",
  },
  bestRunLink: {
    width: "100%",
    _web: {
      cursor: "pointer",
      _hover: {
        opacity: 0.85,
      },
    },
  },
  bestRunMetric: {
    alignItems: "flex-end",
    minWidth: 66,
  },
  bestRunMetrics: {
    alignItems: "center",
    flexDirection: "row",
    gap: 20,
  },
  continueTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  fieldGroup: {
    gap: 9,
    width: "100%",
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "700",
    textAlign: "start",
  },
  historyValue: {
    fontSize: 19,
    fontWeight: "800",
    textAlign: "end",
  },
  hintText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "start",
  },
  importLink: {
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    _web: {
      cursor: "pointer",
      _hover: {
        opacity: 0.85,
      },
    },
  },
  importLinkText: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  mistakeGrid: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
  },
  mistakeOptionCard: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "start",
  },
  primaryButton: {
    alignSelf: "center",
    borderRadius: 999,
    maxWidth: "100%",
    minHeight: 64,
    paddingHorizontal: 24,
    paddingVertical: 8,
    width: "100%",
  },
  startButtonContent: {
    alignItems: "center",
    gap: 2,
    justifyContent: "center",
    width: "100%",
  },
  startButtonSubtitle: {
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 17,
    textAlign: "center",
  },
  startButtonTitle: {
    fontSize: 20,
    fontWeight: "800",
    lineHeight: 24,
    textAlign: "center",
  },
} as const;

export const HomeScreenStyles = StyleSheet.create((theme, rt) => ({
  ...HomeScreenStaticStyles,
  contentStack: {
    gap:
      rt.screen.height < ShortScreenHeightConstant
        ? theme.spacing.md
        : HomeScreenContentStackCompactGap,
    justifyContent: rt.screen.width > theme.contentWidth.standard ? "center" : "flex-end",
    paddingBottom:
      rt.screen.height < ShortScreenHeightConstant ? theme.spacing.xl : theme.spacing.md,
  },
  intentContentStack: {
    gap: 20,
  },
  optionCard: {
    borderCurve: "continuous",
    borderRadius: 18,
    borderWidth: 1,
    gap: 3,
    minHeight: 64,
    paddingHorizontal: rt.screen.width < NarrowScreenWidth ? theme.spacing.sm : theme.spacing.md,
    paddingVertical: 11,
    _web: {
      cursor: "pointer",
      _hover: {
        opacity: 0.85,
      },
    },
  },
  optionDescription: {
    fontSize:
      rt.screen.width < NarrowScreenWidth
        ? OptionDescriptionNarrowFontSize
        : OptionDescriptionFontSize,
    lineHeight: 16,
    textAlign: "start",
  },
  playActions: {
    alignItems: "center",
    gap: 4,
    paddingTop: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.xs : theme.spacing.sm,
    width: "100%",
  },
  setupSection: {
    gap:
      rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : HomeScreenSetupSectionGap,
    width: "100%",
  },
}));
