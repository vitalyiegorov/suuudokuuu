import { CompactMaxFontSizeMultiplierConstant, TextStylesConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";
import { useWindowDimensions } from "react-native";

import { ChallengeRaceBadgeStyles as styles } from "../style/challenge-race-badge.style.ts";

import type { ReactNode } from "react";

const { fontSize, lineHeight } = TextStylesConstant.captionStrong;

interface Props {
  readonly children: ReactNode;
}

export const ChallengeRaceBadgeLabel = ({ children }: Props) => {
  const { fontScale } = useWindowDimensions();

  const textScale = Math.min(Math.max(fontScale, 1), CompactMaxFontSizeMultiplierConstant);
  const labelStyles = [
    styles.label,
    { fontSize: fontSize * textScale, lineHeight: lineHeight * textScale },
  ];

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
