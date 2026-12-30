import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { DailyRecentSolveResultStyles as styles } from "../style/daily-recent-solve-result.style.ts";

import type { DailyResultType } from "@suuudokuuu/progress";

interface Props {
  readonly result: DailyResultType;
}

export const DailyRecentSolveResult = ({ result }: Props) => {
  const { t } = useLingui();
  const elapsedTimeText = useTimerText(result.elapsedTime);

  const { score } = result;

  return (
    <View style={styles.root}>
      <AppText style={styles.value} variant="label">
        {elapsedTimeText}
      </AppText>

      <AppText style={styles.value} tone="hint" variant="caption">
        {t({ message: plural(score, { one: "# point", other: "# points" }) })}
      </AppText>
    </View>
  );
};
