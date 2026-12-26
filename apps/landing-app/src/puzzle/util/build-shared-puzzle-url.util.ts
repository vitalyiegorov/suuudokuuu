import { encodeSharedPuzzle } from '@suuudokuuu/encoder';
import { DifficultyEnum } from '@suuudokuuu/generator';

import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';

import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';

export const buildSharedPuzzleUrl = (
    { isRatingCeiling, rating, sudokuString }: Pick<SerializedPuzzleInterface, 'isRatingCeiling' | 'rating' | 'sudokuString'>,
    difficulty: DifficultyEnum
): string =>
    `${SITE_ORIGIN}/shared/${encodeSharedPuzzle({
        field: sudokuString,
        rating,
        isRatingCeiling,
        difficulty: Object.values(DifficultyEnum).indexOf(difficulty)
    })}`;
