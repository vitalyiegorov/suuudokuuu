import { findDailyDifficulty } from '@suuudokuuu/puzzle-forge';

import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { DailyResultType } from '@suuudokuuu/progress';

const DailyHistoryLength = 10;

export interface DailyCompletedDayInterface {
    readonly dayNumber: number;
    readonly difficulty: DifficultyEnum | undefined;
    readonly result: DailyResultType | undefined;
}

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
