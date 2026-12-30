import { useLingui } from "@lingui/react/macro";
import { AppDivider, AppRow, AppText } from "@suuudokuuu/ui";
import LucideCheck from "lucide-react-native/icons/check";
import { use } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { HistoryDifficultyMeter } from "../../history/component/history-difficulty-meter.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyRecentSolveRowSelectorsEnum } from "../enum/daily-recent-solve-row-selectors.enum.ts";
import { DailyRecentSolveRowStyles as styles } from "../style/daily-recent-solve-row.style.ts";
import { dailyGetDateString } from "../util/daily-get-date-string.util.ts";

import { DailyRecentSolveResult } from "./daily-recent-solve-result.component.tsx";

import type { DailyCompletedDayInterface } from "../interface/daily-completed-day.interface.ts";

const CheckIconSize = 16;
const CheckStrokeWidth = 3;

interface Props {
  readonly day: DailyCompletedDayInterface;
  readonly hasTopDivider: boolean;
}

export const DailyRecentSolveRow = ({ day, hasTopDivider }: Props) => {
  const { i18n, t } = useLingui();
  const { theme } = use(ThemeContext);

  const dateText = new Intl.DateTimeFormat(i18n.locales, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    weekday: "short",
  }).format(new Date(dailyGetDateString(day.dayNumber)));
  const checkIcon = (
    <LucideCheck
      color={theme.colors.text.primary}
      size={CheckIconSize}
      strokeWidth={CheckStrokeWidth}
    />
  );
  const result = isDefined(day.result) ? <DailyRecentSolveResult result={day.result} /> : null;

  return (
    <>
      {hasTopDivider ? <AppDivider /> : null}

      <AppRow
        leading={checkIcon}
        testID={`${DailyRecentSolveRowSelectorsEnum.Root}.${day.dayNumber}`}
        title={dateText}
        trailing={result}
      >
        <View style={styles.difficulty}>
          <HistoryDifficultyMeter difficulty={day.difficulty} />

          <AppText tone="hint" variant="caption">
            {t(getDifficultyMessage(day.difficulty))}
          </AppText>
        </View>
      </AppRow>
    </>
  );
};
