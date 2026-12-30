import { useLingui } from "@lingui/react/macro";
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from "@suuudokuuu/ui";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { PauseScreenSelectorsEnum } from "../enum/pause-screen-selectors.enum.ts";

interface Props {
  readonly timeText: string;
  readonly scoreText: string;
  readonly mistakesText: string;
}

export const PauseScreenStats = ({ timeText, scoreText, mistakesText }: Props) => {
  const { t } = useLingui();
  const isCalmMode = useSettings().calmMode;

  return (
    <AppMetricStrip>
      <AppMetricStripValueItem
        label={t`Mistakes`}
        testID={PauseScreenSelectorsEnum.MistakesValue}
        value={mistakesText}
      />
      <AppMetricStripSeparator />
      <AppMetricStripValueItem
        label={t`Time`}
        testID={PauseScreenSelectorsEnum.TimeValue}
        value={timeText}
      />
      {!isCalmMode && (
        <>
          <AppMetricStripSeparator />
          <AppMetricStripValueItem
            label={t`Score`}
            testID={PauseScreenSelectorsEnum.ScoreValue}
            value={scoreText}
          />
        </>
      )}
    </AppMetricStrip>
  );
};
