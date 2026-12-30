import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { type StyleProp, type TextStyle, View, type ViewStyle } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { AppText } from "../../text/component/app-text.component.tsx";
import { AppMetricStripItemStyles as styles } from "../style/app-metric-strip-item.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children?: ReactNode;
  readonly label?: string | undefined;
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
      {isNotEmptyString(label) && (
        <AppText
          adjustsFontSizeToFit
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          minimumFontScale={MetricMinimumFontScaleConstant}
          numberOfLines={1}
          style={labelStyles}
          tone="hint"
          variant="overline"
        >
          {label}
        </AppText>
      )}

      {children}
    </View>
  );
};
