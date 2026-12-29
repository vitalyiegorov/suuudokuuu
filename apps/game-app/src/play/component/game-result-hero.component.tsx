import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { type ReactNode, use } from "react";
import { View } from "react-native";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { Header } from "../../chrome/component/header.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameResultHeroStyles as styles } from "../style/game-result-hero.style.ts";

interface Props {
  readonly children?: ReactNode;
  readonly descriptorTestID?: string;
  readonly descriptorText: string;
  readonly icon: ReactNode;
  readonly titleText: string;
}

export const GameResultHero = ({
  children,
  descriptorTestID,
  descriptorText,
  icon,
  titleText,
}: Props) => {
  const { theme } = use(ThemeContext);
  const descriptorPillStyles = [
    styles.descriptorPill,
    { borderColor: theme.colors.surface.border },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.icon}>{icon}</View>

      <Header
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        style={styles.title}
        text={titleText}
      />

      <View style={styles.descriptorRow}>
        <View style={descriptorPillStyles}>
          <BlackText
            adjustsFontSizeToFit
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            minimumFontScale={MetricMinimumFontScaleConstant}
            numberOfLines={1}
            style={styles.descriptorText}
            testID={descriptorTestID}
          >
            {descriptorText}
          </BlackText>
        </View>
      </View>

      {children}
    </View>
  );
};
