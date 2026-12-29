import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { type StyleProp, type TextStyle, type ViewStyle } from "react-native";

import { FitText } from "../../fit-text/component/fit-text.component.tsx";
import { AppMetricStripItemStyles as styles } from "../style/app-metric-strip-item.style.ts";

import { AppMetricStripItem } from "./app-metric-strip-item.component.tsx";

interface Props {
  readonly label: string;
  readonly labelStyle?: StyleProp<TextStyle>;
  readonly maxFontSizeMultiplier?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
  readonly value: string;
  readonly valueStyle?: StyleProp<TextStyle>;
}

export const AppMetricStripValueItem = ({
  label,
  labelStyle,
  maxFontSizeMultiplier = CompactMaxFontSizeMultiplierConstant,
  style,
  testID,
  value,
  valueStyle,
}: Props) => {
  const valueStyles = [styles.value, valueStyle];

  return (
    <AppMetricStripItem
      label={label}
      labelStyle={labelStyle}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={style}
    >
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
    </AppMetricStripItem>
  );
};
