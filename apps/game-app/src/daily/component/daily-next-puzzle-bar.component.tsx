import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { findDailyDifficulty } from "@suuudokuuu/puzzle-forge";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";
import LucideClock from "lucide-react-native/icons/clock";
import { use } from "react";
import { View } from "react-native";

import { TimeConstant } from "../../@generic/constant/time.constant.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { HistoryDifficultyMeter } from "../../history/component/history-difficulty-meter.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyNextPuzzleBarSelectorsEnum } from "../enum/daily-next-puzzle-bar-selectors.enum.ts";
import { DailyNextPuzzleBarStyles as styles } from "../style/daily-next-puzzle-bar.style.ts";

import type { ReactNode } from "react";

const ClockIconSize = 18;
const NoBreakSpace = "\u00A0";

interface Props {
  readonly children: ReactNode;
  readonly nowMs: number;
  readonly todayDayNumber: number;
}

export const DailyNextPuzzleBar = ({ children, nowMs, todayDayNumber }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const tomorrowDifficulty = findDailyDifficulty(todayDayNumber + 1);
  const secondsUntilTomorrow = Math.max(
    0,
    (todayDayNumber + 1) * TimeConstant.secondsPerDay -
      Math.floor(nowMs / TimeConstant.millisecondsPerSecond),
  );
  const hours = Math.floor(secondsUntilTomorrow / TimeConstant.secondsPerHour);
  const minutes = Math.floor(
    (secondsUntilTomorrow % TimeConstant.secondsPerHour) / TimeConstant.secondsPerMinute,
  );
  const hoursText = t({ message: plural(hours, { one: "# hr", other: "# hr" }) }).replace(
    " ",
    NoBreakSpace,
  );
  const minutesText = t({ message: plural(minutes, { one: "# min", other: "# min" }) }).replace(
    " ",
    NoBreakSpace,
  );

  return (
    <View style={styles.root} testID={DailyNextPuzzleBarSelectorsEnum.Root}>
      <LucideClock color={theme.colors.text.hint} size={ClockIconSize} />

      <View style={styles.texts}>
        <AppText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          style={styles.countdown}
          testID={DailyNextPuzzleBarSelectorsEnum.Countdown}
          variant="label"
        >
          {t`New puzzle in ${hoursText} ${minutesText}`.replace(
            ` ${minutesText}`,
            `${NoBreakSpace}${minutesText}`,
          )}
        </AppText>

        <View style={styles.tomorrow}>
          <AppText tone="hint" variant="caption">{t`Tomorrow:`}</AppText>

          <HistoryDifficultyMeter difficulty={tomorrowDifficulty} />

          <AppText tone="hint" variant="caption">
            {t(getDifficultyMessage(tomorrowDifficulty))}
          </AppText>
        </View>
      </View>

      {children}
    </View>
  );
};
