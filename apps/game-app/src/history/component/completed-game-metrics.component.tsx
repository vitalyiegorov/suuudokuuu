import { useLingui } from "@lingui/react/macro";
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from "@suuudokuuu/ui";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getMistakesValueText } from "../../@generic/util/get-mistakes-value-text.util.ts";

import type { CompletedGameType } from "@suuudokuuu/progress";

interface Props {
  readonly game: CompletedGameType;
}

export const CompletedGameMetrics = ({ game }: Props) => {
  const { i18n, t } = useLingui();
  const mistakesValue = getMistakesValueText(game.mistakes, game.maxMistakes);
  const elapsedTimeText = useTimerText(game.elapsedTime);

  return (
    <AppMetricStrip>
      <AppMetricStripValueItem label={t`Mistakes`} value={mistakesValue} />
      <AppMetricStripSeparator />
      <AppMetricStripValueItem label={t`Time`} value={elapsedTimeText} />
      <AppMetricStripSeparator />
      <AppMetricStripValueItem
        label={t`Score`}
        value={new Intl.NumberFormat(i18n.locales).format(game.score)}
      />
    </AppMetricStrip>
  );
};
