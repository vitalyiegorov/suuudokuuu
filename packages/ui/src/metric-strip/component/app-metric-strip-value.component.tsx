import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";

import { FitText } from "../../fit-text/component/fit-text.component.tsx";
import { AppMetricStripItemStyles as styles } from "../style/app-metric-strip-item.style.ts";

import type { StyleProp, TextStyle } from "react-native";

interface Props {
  readonly maxFontSizeMultiplier?: number;
  readonly style?: StyleProp<TextStyle>;
  readonly testID?: string | undefined;
  readonly value: string;
}

export const AppMetricStripValue = ({
  maxFontSizeMultiplier = CompactMaxFontSizeMultiplierConstant,
  style,
  testID,
  value,
}: Props) => {
  const valueStyles = [styles.value, style];

  return (
    <FitText
      adjustsFontSizeToFit
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      minimumFontScale={MetricMinimumFontScaleConstant}
      numberOfLines={1}
      style={valueStyles}
      testID={testID}
    >
      {value}
    </FitText>
  );
};
