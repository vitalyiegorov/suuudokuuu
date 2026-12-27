import { AppMetricStripValueItem } from "@suuudokuuu/ui";

import { HistoryMetricStyles as styles } from "../style/history-metric.style.ts";

interface Props {
  readonly label: string;
  readonly value: string;
}

export const HistoryMetric = ({ label, value }: Props) => (
  <AppMetricStripValueItem
    label={label}
    labelStyle={styles.label}
    style={styles.item}
    value={value}
    valueStyle={styles.value}
  />
);
