import { Trans } from "@lingui/react/macro";
import { use } from "react";
import { View } from "react-native";

import { HistorySectionTitle } from "../../history/component/history-section-title.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyRecentSolvesSelectorsEnum } from "../enum/daily-recent-solves-selectors.enum.ts";
import { DailyRecentSolvesStyles as styles } from "../style/daily-recent-solves.style.ts";

import { DailyRecentSolveRow } from "./daily-recent-solve-row.component.tsx";

import type { DailyCompletedDayInterface } from "../interface/daily-completed-day.interface.ts";

interface Props {
  readonly days: readonly DailyCompletedDayInterface[];
}

export const DailyRecentSolves = ({ days }: Props) => {
  const { theme } = use(ThemeContext);

  const rows = days.map((day, index) => ({ day, hasTopDivider: index > 0 }));
  const listStyles = [styles.list, { backgroundColor: theme.colors.surface.group }];

  return (
    <View style={styles.root} testID={DailyRecentSolvesSelectorsEnum.Root}>
      <HistorySectionTitle>
        <Trans>Recent solves</Trans>
      </HistorySectionTitle>

      <View style={listStyles}>
        {rows.map(({ day, hasTopDivider }) => (
          <DailyRecentSolveRow day={day} hasTopDivider={hasTopDivider} key={day.dayNumber} />
        ))}
      </View>
    </View>
  );
};
