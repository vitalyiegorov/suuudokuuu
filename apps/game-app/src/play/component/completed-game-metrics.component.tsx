import { useLingui } from "@lingui/react/macro";
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from "@suuudokuuu/ui";

import { isDefined } from "@rnw-community/shared";

import { CompletedGameMetricsStyles as styles } from "../style/completed-game-metrics.style.ts";

interface Props {
  readonly hintsTestID?: string;
  readonly hintsText?: string;
  readonly mistakesTestID: string;
  readonly mistakesText: string;
  readonly timeTestID: string;
  readonly timeText: string;
}

export const CompletedGameMetrics = ({
  hintsTestID,
  hintsText,
  mistakesTestID,
  mistakesText,
  timeTestID,
  timeText,
}: Props) => {
  const { t } = useLingui();

  return (
    <AppMetricStrip style={styles.strip}>
      <AppMetricStripValueItem
        label={t`Mistakes`}
        style={styles.item}
        testID={mistakesTestID}
        value={mistakesText}
      />
      <AppMetricStripSeparator />
      <AppMetricStripValueItem
        label={t`Time`}
        style={styles.item}
        testID={timeTestID}
        value={timeText}
      />
      {isDefined(hintsText) ? (
        <>
          <AppMetricStripSeparator />
          <AppMetricStripValueItem
            label={t`Hints`}
            style={styles.item}
            {...(isDefined(hintsTestID) && { testID: hintsTestID })}
            value={hintsText}
          />
        </>
      ) : null}
    </AppMetricStrip>
  );
};
