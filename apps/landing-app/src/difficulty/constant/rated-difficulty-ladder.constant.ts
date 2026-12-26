import { DifficultyEnum } from '@suuudokuuu/generator';

import type { RatedDifficultyType } from '../type/rated-difficulty.type.ts';

export const RATED_DIFFICULTY_LADDER: RatedDifficultyType[] = [
    DifficultyEnum.Newbie,
    DifficultyEnum.Easy,
    DifficultyEnum.Medium,
    DifficultyEnum.Hard,
    DifficultyEnum.Nightmare,
    DifficultyEnum.Hell
];
