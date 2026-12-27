import { useLingui } from "@lingui/react/macro";
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from "@suuudokuuu/ui";

import { UkraineSupportCard } from "../../chrome/component/ukraine-support-card.component.tsx";
import { CompletedGameResultDetailsStyles as styles } from "../style/completed-game-result-details.style.ts";

import type { UkraineSupportCardContextType } from "../../chrome/type/ukraine-support-card-context.type.ts";

interface Props {
  readonly mistakes: number;
  readonly resultContext: UkraineSupportCardContextType;
  readonly mistakesTestID: string;
  readonly timeTestID: string;
  readonly timeText: string;
  readonly ukraineSupportTestID: string;
}

export const CompletedGameResultDetails = ({
  mistakes,
  mistakesTestID,
  resultContext,
  timeTestID,
  timeText,
  ukraineSupportTestID,
}: Props) => {
  const { t } = useLingui();

  return (
    <>
      <AppMetricStrip style={styles.strip}>
        <AppMetricStripValueItem
          label={t`Time`}
          style={styles.item}
          testID={timeTestID}
          value={timeText}
        />
        <AppMetricStripSeparator />
        <AppMetricStripValueItem
          label={t`Mistakes`}
          style={styles.item}
          testID={mistakesTestID}
          value={String(mistakes)}
        />
      </AppMetricStrip>

      <UkraineSupportCard
        context={resultContext}
        testID={ukraineSupportTestID}
        variant="bordered"
      />
    </>
  );
};
