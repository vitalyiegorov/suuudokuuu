import { useLingui } from "@lingui/react/macro";
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from "@suuudokuuu/ui";

import { isDefined } from "@rnw-community/shared";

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
    <AppMetricStrip>
      <AppMetricStripValueItem label={t`Mistakes`} testID={mistakesTestID} value={mistakesText} />
      <AppMetricStripSeparator />
      <AppMetricStripValueItem label={t`Time`} testID={timeTestID} value={timeText} />
      {isDefined(hintsText) ? (
        <>
          <AppMetricStripSeparator />
          <AppMetricStripValueItem
            label={t`Hints`}
            {...(isDefined(hintsTestID) && { testID: hintsTestID })}
            value={hintsText}
          />
        </>
      ) : null}
    </AppMetricStrip>
  );
};
