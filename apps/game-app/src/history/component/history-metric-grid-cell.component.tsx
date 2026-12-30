import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppMetricStripValue, AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { HistoryMetricGridCellStyles as styles } from "../style/history-metric-grid-cell.style.ts";

interface Props {
  readonly hasBottomLine: boolean;
  readonly hasEndLine: boolean;
  readonly label: string;
  readonly value: string;
}

export const HistoryMetricGridCell = ({ hasBottomLine, hasEndLine, label, value }: Props) => {
  const cellStyles = [
    styles.cell,
    hasEndLine && styles.endLine,
    hasBottomLine && styles.bottomLine,
  ];

  return (
    <View accessible style={cellStyles}>
      <AppText
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        tone="hint"
        variant="caption"
      >
        {label}
      </AppText>
      <AppMetricStripValue size="md" value={value} />
    </View>
  );
};
