import { isDefined } from '@rnw-community/shared';

import { findDailyDifficulty } from './find-daily-difficulty.util.ts';
import { getDailyDayNumber } from './get-daily-day-number.util.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';

export const getDailyDifficulty = (dateString: string): DifficultyEnum => {
    const difficulty = findDailyDifficulty(getDailyDayNumber(dateString));

    if (!isDefined(difficulty)) {
        throw new RangeError(`No daily puzzle exists for ${dateString}`);
    }

    return difficulty;
};
