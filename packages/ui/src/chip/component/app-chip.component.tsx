import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { type TextProps, View, type ViewProps } from "react-native";

import { AppText } from "../../text/component/app-text.component.tsx";
import { AppChipStyles as styles } from "../style/app-chip.style.ts";

import type { ReactNode } from "react";

interface Props extends Pick<TextProps, "numberOfLines">, Pick<ViewProps, "style" | "testID"> {
  readonly isSelected?: boolean;
  readonly leading?: ReactNode;
  readonly text: string;
  readonly textTestID?: string | undefined;
  readonly tone?: "hint" | "primary";
  readonly trailing?: ReactNode;
}

export const AppChip = ({
  isSelected = false,
  leading,
  numberOfLines = 1,
  style,
  testID,
  text,
  textTestID,
  tone = "primary",
  trailing,
}: Props) => {
  const chipStyles = [styles.chip, isSelected && styles.selected, style];
  const textTone = isSelected ? "inverse" : tone;

  return (
    <View style={chipStyles} testID={testID}>
      {leading}
      <AppText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        minimumFontScale={MetricMinimumFontScaleConstant}
        numberOfLines={numberOfLines}
        style={styles.text}
        testID={textTestID}
        tone={textTone}
        variant="captionStrong"
      >
        {text}
      </AppText>
      {trailing}
    </View>
  );
};
