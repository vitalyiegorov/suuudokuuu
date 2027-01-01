import { compositeColors, parseColor } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

import type { ThemeInterface } from "@suuudokuuu/theme";

const fadeHeight = 24;
const opaqueWhite = { red: 255, green: 255, blue: 255, alpha: 1 };

const getCardFade = ({ background, surface }: ThemeInterface["colors"]): string => {
  const page = parseColor(background) ?? opaqueWhite;
  const { red, green, blue } = compositeColors(parseColor(surface.group) ?? page, page);
  const channels = [red, green, blue].map(Math.round).join(", ");

  return `linear-gradient(to bottom, rgba(${channels}, 0), rgba(${channels}, 1))`;
};

export const HintStepNarrationStyles = StyleSheet.create((theme, rt) => ({
  container: {
    gap: theme.spacing.xs,
    minHeight: 0,
  },
  fade: {
    backgroundImage: getCardFade(theme.colors),
    bottom: 0,
    height: fadeHeight,
    left: 0,
    pointerEvents: "none",
    position: "absolute",
    right: 0,
  },
  witness: {
    flexDirection: rt.fontScale > 1 ? "column-reverse" : "column",
    gap: theme.spacing.xs,
  },
  narrationArea: {
    flexShrink: 1,
    marginBottom: -theme.spacing.sm,
    minHeight: 0,
  },
  narrationContent: {
    paddingBottom: theme.spacing.sm,
  },
  narrationScroll: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 0,
  },
  narration: {
    flexShrink: 1,
  },
}));
