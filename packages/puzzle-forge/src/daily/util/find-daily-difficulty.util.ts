import { DAILY_DIFFICULTY_LADDER } from '../constant/daily-difficulty-ladder.constant.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';

export const findDailyDifficulty = (dayNumber: number): DifficultyEnum | undefined =>
    DAILY_DIFFICULTY_LADDER[dayNumber % DAILY_DIFFICULTY_LADDER.length];
