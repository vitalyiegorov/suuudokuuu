import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { AppDivider, AppSection, AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { DailyWeekCardSelectorsEnum } from "../enum/daily-week-card-selectors.enum.ts";
import { DailyWeekDayStateEnum } from "../enum/daily-week-day-state.enum.ts";
import { DailyWeekStripSelectorsEnum } from "../enum/daily-week-strip-selectors.enum.ts";
import { DailyWeekCardStyles as styles } from "../style/daily-week-card.style.ts";

import { DailyWeekDay } from "./daily-week-day.component.tsx";

import type { DailyWeekDayInterface } from "../interface/daily-week-day.interface.ts";

const DailyWeekPastDaysCount = 5;
const DailyWeekLength = 7;

const getDayState = (
  dayNumber: number,
  todayDayNumber: number,
  isSolved: boolean,
): DailyWeekDayStateEnum => {
  if (dayNumber > todayDayNumber) {
    return DailyWeekDayStateEnum.UPCOMING;
  }

  if (dayNumber === todayDayNumber) {
    return isSolved ? DailyWeekDayStateEnum.TODAY_SOLVED : DailyWeekDayStateEnum.TODAY;
  }

  return isSolved ? DailyWeekDayStateEnum.SOLVED : DailyWeekDayStateEnum.MISSED;
};

const dailyGetWeekDays = (
  todayDayNumber: number,
  completedDayNumbers: readonly number[],
  firstGameDayNumber: number,
): readonly DailyWeekDayInterface[] => {
  const isSolved = (dayNumber: number) => completedDayNumbers.includes(dayNumber);

  return Array.from({ length: DailyWeekLength }, (_unusedValue, offset) => {
    const dayNumber = todayDayNumber - DailyWeekPastDaysCount + offset;
    const isDaySolved = isSolved(dayNumber);
    const state = getDayState(dayNumber, todayDayNumber, isDaySolved);
    const isBeforeFirstGame =
      state === DailyWeekDayStateEnum.MISSED && dayNumber < firstGameDayNumber;

    return {
      dayNumber,
      isLinkedToNext: isDaySolved && isSolved(dayNumber + 1),
      isLinkedToPrevious: isDaySolved && isSolved(dayNumber - 1) && offset > 0,
      state: isBeforeFirstGame ? DailyWeekDayStateEnum.BEFORE_FIRST_GAME : state,
    };
  });
};

interface Props {
  readonly bestStreak: number;
  readonly completedDayNumbers: readonly number[];
  readonly firstGameDayNumber: number;
  readonly todayDayNumber: number;
}

export const DailyWeekCard = ({
  bestStreak,
  completedDayNumbers,
  firstGameDayNumber,
  todayDayNumber,
}: Props) => {
  const { t } = useLingui();
  const streakText = isPositiveNumber(bestStreak)
    ? t({
        message: plural(bestStreak, { one: "Best streak: # day", other: "Best streak: # days" }),
      })
    : t`Solve the daily puzzle every day to build a streak.`;

  return (
    <AppSection>
      <View style={styles.strip} testID={DailyWeekStripSelectorsEnum.Root}>
        {dailyGetWeekDays(todayDayNumber, completedDayNumbers, firstGameDayNumber).map((day) => (
          <DailyWeekDay day={day} key={day.dayNumber} />
        ))}
      </View>

      <AppDivider inset="both" />

      <View style={styles.bestStreak}>
        <AppText
          testID={DailyWeekCardSelectorsEnum.BestStreak}
          tone="hint"
          variant="captionStrong"
        >
          {streakText}
        </AppText>
      </View>
    </AppSection>
  );
};
