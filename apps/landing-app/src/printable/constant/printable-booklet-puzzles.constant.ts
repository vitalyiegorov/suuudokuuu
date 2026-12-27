import { DifficultyEnum, Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { isDefined } from '@rnw-community/shared';

import { INFINITY_CORPUS_PUZZLES } from '../../difficulty/constant/infinity-corpus-puzzles.constant.ts';
import { RATING_SAMPLE_PUZZLES } from '../../rating/constant/rating-sample-puzzles.constant.ts';

import { PRINTABLE_BOOKLET_SIZE } from './printable-booklet-size.constant.ts';

import type { RatedSamplePuzzleInterface } from '../../rating/interface/rated-sample-puzzle.interface.ts';

const toNonEmptyPuzzles = ([first, ...rest]: string[]): [string, ...string[]] => {
    if (!isDefined(first)) {
        throw new RangeError('A printable booklet needs at least one puzzle');
    }

    return [first, ...rest];
};

const toBookletPuzzles = (sample: RatedSamplePuzzleInterface[]): [string, ...string[]] =>
    toNonEmptyPuzzles(sample.slice(0, PRINTABLE_BOOKLET_SIZE).map(entry => entry.puzzle));

export const PRINTABLE_BOOKLET_PUZZLES: Record<DifficultyEnum, [string, ...string[]]> = {
    [DifficultyEnum.Newbie]: toBookletPuzzles(RATING_SAMPLE_PUZZLES[DifficultyEnum.Newbie]),
    [DifficultyEnum.Easy]: toBookletPuzzles(RATING_SAMPLE_PUZZLES[DifficultyEnum.Easy]),
    [DifficultyEnum.Medium]: toBookletPuzzles(RATING_SAMPLE_PUZZLES[DifficultyEnum.Medium]),
    [DifficultyEnum.Hard]: toBookletPuzzles(RATING_SAMPLE_PUZZLES[DifficultyEnum.Hard]),
    [DifficultyEnum.Nightmare]: toBookletPuzzles(RATING_SAMPLE_PUZZLES[DifficultyEnum.Nightmare]),
    [DifficultyEnum.Hell]: toBookletPuzzles(RATING_SAMPLE_PUZZLES[DifficultyEnum.Hell]),
    [DifficultyEnum.Infinity]: toNonEmptyPuzzles(
        INFINITY_CORPUS_PUZZLES.slice(0, PRINTABLE_BOOKLET_SIZE).map(entry =>
            Sudoku.fromString(entry.puzzle, defaultSudokuConfig).toString()
        )
    )
};
