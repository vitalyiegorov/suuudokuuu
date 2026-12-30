import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppText, useCappedTextStyle } from "@suuudokuuu/ui";
import { Platform } from "react-native";

import { ChallengeRaceBadgeStyles as styles } from "../style/challenge-race-badge.style.ts";

import type { ReactNode } from "react";

const HighDrawnLocales: ReadonlySet<string> = new Set(["bn", "hi"]);
const HighDrawnShiftRatio = 0.16;

interface Props {
  readonly children: ReactNode;
}

export const ChallengeRaceBadgeLabel = ({ children }: Props) => {
  const {
    i18n: { locale },
  } = useLingui();
  const textStyle = useCappedTextStyle("captionStrong", CompactMaxFontSizeMultiplierConstant);

  const isDrawnHigh = Platform.OS === "android" && HighDrawnLocales.has(locale);
  const shiftStyle = isDrawnHigh && {
    transform: [{ translateY: textStyle.fontSize * HighDrawnShiftRatio }],
  };
  const labelStyles = [styles.label, textStyle, shiftStyle];

  return (
    <AppText
      adjustsFontSizeToFit
      allowFontScaling={false}
      numberOfLines={1}
      style={labelStyles}
      variant="captionStrong"
    >
      {children}
    </AppText>
  );
};
