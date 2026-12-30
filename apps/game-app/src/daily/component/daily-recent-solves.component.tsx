import { useLingui } from "@lingui/react/macro";
import { AppSection } from "@suuudokuuu/ui";

import { DailyRecentSolvesSelectorsEnum } from "../enum/daily-recent-solves-selectors.enum.ts";

import { DailyRecentSolveRow } from "./daily-recent-solve-row.component.tsx";

import type { DailyCompletedDayInterface } from "../interface/daily-completed-day.interface.ts";

interface Props {
  readonly days: readonly DailyCompletedDayInterface[];
}

export const DailyRecentSolves = ({ days }: Props) => {
  const { t } = useLingui();

  const rows = days.map((day, index) => ({ day, hasTopDivider: index > 0 }));

  return (
    <AppSection testID={DailyRecentSolvesSelectorsEnum.Root} title={t`Recent solves`}>
      {rows.map(({ day, hasTopDivider }) => (
        <DailyRecentSolveRow day={day} hasTopDivider={hasTopDivider} key={day.dayNumber} />
      ))}
    </AppSection>
  );
};
