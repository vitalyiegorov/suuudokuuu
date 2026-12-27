import { findDailyDifficulty } from '@suuudokuuu/puzzle-forge';

import type { DailyCompletedDayInterface } from '../interface/daily-completed-day.interface.ts';
import type { DailyResultType } from '@suuudokuuu/progress';

const DailyHistoryLength = 10;

export const dailyGetCompletedDays = (
    completedDayNumbers: readonly number[],
    todayDayNumber: number,
    dailyResults: readonly DailyResultType[]
): readonly DailyCompletedDayInterface[] => {
    const previousDayNumbers = completedDayNumbers.filter(dayNumber => dayNumber !== todayDayNumber);

    previousDayNumbers.sort((firstDayNumber, secondDayNumber) => secondDayNumber - firstDayNumber);

    return previousDayNumbers.slice(0, DailyHistoryLength).map(dayNumber => ({
        dayNumber,
        difficulty: findDailyDifficulty(dayNumber),
        result: dailyResults.find(dailyResult => dailyResult.dailyDayNumber === dayNumber)
    }));
};
