import { AppMetricStripItem } from "./app-metric-strip-item.component.tsx";
import { AppMetricStripValue } from "./app-metric-strip-value.component.tsx";

import type { StyleProp, TextStyle, ViewStyle } from "react-native";

interface Props {
  readonly label: string;
  readonly labelStyle?: StyleProp<TextStyle>;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
  readonly value: string;
  readonly valueStyle?: StyleProp<TextStyle>;
}

export const AppMetricStripValueItem = ({
  label,
  labelStyle,
  style,
  testID,
  value,
  valueStyle,
}: Props) => (
  <AppMetricStripItem label={label} labelStyle={labelStyle} style={style}>
    <AppMetricStripValue style={valueStyle} testID={testID} value={value} />
  </AppMetricStripItem>
);
