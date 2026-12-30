import { View } from "react-native";

import { HistoryMetricGridStyles as styles } from "../style/history-metric-grid.style.ts";

import { HistoryMetricGridCell } from "./history-metric-grid-cell.component.tsx";

const ColumnCount = 3;

interface Props {
  readonly cells: readonly { readonly label: string; readonly value: string }[];
}

export const HistoryMetricGrid = ({ cells }: Props) => (
  <View style={styles.grid}>
    {cells.map(({ label, value }, index) => {
      const hasBottomLine = index < cells.length - ColumnCount;
      const hasEndLine = (index + 1) % ColumnCount > 0;

      return (
        <HistoryMetricGridCell
          hasBottomLine={hasBottomLine}
          hasEndLine={hasEndLine}
          key={label}
          label={label}
          value={value}
        />
      );
    })}
  </View>
);
