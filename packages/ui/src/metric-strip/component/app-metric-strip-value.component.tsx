import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";

import { AppText } from "../../text/component/app-text.component.tsx";
import { AppMetricStripItemStyles as styles } from "../style/app-metric-strip-item.style.ts";

import type { StyleProp, TextStyle } from "react-native";

interface Props {
  readonly maxFontSizeMultiplier?: number;
  readonly size?: "md" | "sm";
  readonly style?: StyleProp<TextStyle>;
  readonly testID?: string | undefined;
  readonly value: string;
}

export const AppMetricStripValue = ({
  maxFontSizeMultiplier = CompactMaxFontSizeMultiplierConstant,
  size = "sm",
  style,
  testID,
  value,
}: Props) => {
  const variant = size === "md" ? "heading" : "label";
  const valueStyles = [styles.value, style];

  return (
    <AppText
      adjustsFontSizeToFit
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      minimumFontScale={MetricMinimumFontScaleConstant}
      numberOfLines={1}
      style={valueStyles}
      testID={testID}
      variant={variant}
    >
      {value}
    </AppText>
  );
};
