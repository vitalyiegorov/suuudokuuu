import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { type StyleProp, type TextStyle, View, type ViewStyle } from "react-native";

import { FitText } from "../../fit-text/component/fit-text.component.tsx";
import { AppMetricStripItemStyles as styles } from "../style/app-metric-strip-item.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly label: string;
  readonly labelStyle?: StyleProp<TextStyle>;
  readonly maxFontSizeMultiplier?: number;
  readonly style?: StyleProp<ViewStyle>;
}

export const AppMetricStripItem = ({
  children,
  label,
  labelStyle,
  maxFontSizeMultiplier = CompactMaxFontSizeMultiplierConstant,
  style,
}: Props) => {
  const itemStyles = [styles.item, style];
  const labelStyles = [styles.label, labelStyle];

  return (
    <View style={itemStyles}>
      <FitText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        minimumFontScale={MetricMinimumFontScaleConstant}
        numberOfLines={1}
        style={labelStyles}
      >
        {label}
      </FitText>

      {children}
    </View>
  );
};
