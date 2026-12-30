import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppChip, AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ResultHeroStyles as styles } from "../style/result-hero.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children?: ReactNode;
  readonly descriptorTestID?: string;
  readonly descriptorText: string;
  readonly icon: ReactNode;
  readonly titleText: string;
}

export const ResultHero = ({
  children,
  descriptorTestID,
  descriptorText,
  icon,
  titleText,
}: Props) => (
  <View style={styles.container}>
    <View style={styles.icon}>{icon}</View>

    <AppText
      accessibilityRole="header"
      maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
      style={styles.title}
      variant="title"
    >
      {titleText}
    </AppText>

    <AppChip
      numberOfLines={2}
      style={styles.descriptor}
      text={descriptorText}
      textTestID={descriptorTestID}
    />

    {children}
  </View>
);
