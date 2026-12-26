import { DifficultyEnum } from '@suuudokuuu/generator';

import { easySudokuPageMetadata } from '../metadata/easy-sudoku-page.metadata.ts';
import { hardSudokuPageMetadata } from '../metadata/hard-sudoku-page.metadata.ts';
import { hellSudokuPageMetadata } from '../metadata/hell-sudoku-page.metadata.ts';
import { infinitySudokuPageMetadata } from '../metadata/infinity-sudoku-page.metadata.ts';
import { mediumSudokuPageMetadata } from '../metadata/medium-sudoku-page.metadata.ts';
import { newbieSudokuPageMetadata } from '../metadata/newbie-sudoku-page.metadata.ts';
import { nightmareSudokuPageMetadata } from '../metadata/nightmare-sudoku-page.metadata.ts';

export const DIFFICULTY_PAGE_PATHS: Record<DifficultyEnum, string> = {
    [DifficultyEnum.Newbie]: newbieSudokuPageMetadata.path,
    [DifficultyEnum.Easy]: easySudokuPageMetadata.path,
    [DifficultyEnum.Medium]: mediumSudokuPageMetadata.path,
    [DifficultyEnum.Hard]: hardSudokuPageMetadata.path,
    [DifficultyEnum.Nightmare]: nightmareSudokuPageMetadata.path,
    [DifficultyEnum.Hell]: hellSudokuPageMetadata.path,
    [DifficultyEnum.Infinity]: infinitySudokuPageMetadata.path
};
