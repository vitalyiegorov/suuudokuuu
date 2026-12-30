import { useLingui } from "@lingui/react/macro";
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from "@suuudokuuu/ui";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { ChallengeResultScreenSelectorsEnum } from "../enum/challenge-result-screen-selectors.enum.ts";

interface Props {
  readonly challengeTime: number;
  readonly elapsedTime: number;
}

export const ChallengeResultTimes = ({ challengeTime, elapsedTime }: Props) => {
  const { t } = useLingui();
  const challengeTimeText = useTimerText(challengeTime);
  const elapsedTimeText = useTimerText(elapsedTime);

  return (
    <AppMetricStrip>
      <AppMetricStripValueItem
        label={t`You`}
        size="md"
        testID={ChallengeResultScreenSelectorsEnum.YourTimeValue}
        value={elapsedTimeText}
      />
      <AppMetricStripSeparator />
      <AppMetricStripValueItem
        label={t`Rival`}
        size="md"
        testID={ChallengeResultScreenSelectorsEnum.OpponentTimeValue}
        value={challengeTimeText}
      />
    </AppMetricStrip>
  );
};
