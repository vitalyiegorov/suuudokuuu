import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { View } from "react-native";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { HistoryProgressBoxCellStyles as styles } from "../style/history-progress-box-cell.style.ts";

const BoxSize = 3;
const LastRowStartIndex = BoxSize;

interface Props {
  readonly index: number;
  readonly label: string;
  readonly value: string;
}

export const HistoryProgressBoxCell = ({ index, label, value }: Props) => {
  const cellStyles = [
    styles.cell,
    index % BoxSize < BoxSize - 1 && styles.rightLine,
    index < LastRowStartIndex && styles.bottomLine,
  ];

  return (
    <View accessible style={cellStyles}>
      <BlackText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        minimumFontScale={MetricMinimumFontScaleConstant}
        numberOfLines={1}
        style={styles.label}
      >
        {label}
      </BlackText>
      <BlackText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        minimumFontScale={MetricMinimumFontScaleConstant}
        numberOfLines={1}
        style={styles.value}
      >
        {value}
      </BlackText>
    </View>
  );
};
