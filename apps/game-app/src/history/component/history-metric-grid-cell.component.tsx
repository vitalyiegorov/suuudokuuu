import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppMetricStripValue, AppText, useAppLayout } from "@suuudokuuu/ui";
import { View } from "react-native";

import { HistoryMetricGridCellStyles as styles } from "../style/history-metric-grid-cell.style.ts";

interface Props {
  readonly hasBottomLine: boolean;
  readonly hasEndLine: boolean;
  readonly label: string;
  readonly longestWordLength: number;
  readonly value: string;
}

export const HistoryMetricGridCell = ({
  hasBottomLine,
  hasEndLine,
  label,
  longestWordLength,
  value,
}: Props) => {
  const { width } = useAppLayout();

  const cellStyles = [
    styles.cell,
    hasEndLine && styles.endLine,
    hasBottomLine && styles.bottomLine,
  ];

  return (
    <View accessible style={cellStyles}>
      <AppText
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        style={styles.label(width, longestWordLength)}
        tone="hint"
        variant="caption"
      >
        {label}
      </AppText>
      <AppMetricStripValue size="md" value={value} />
    </View>
  );
};
