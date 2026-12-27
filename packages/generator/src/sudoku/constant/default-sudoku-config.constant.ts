import { DifficultyEnum } from '../enum/difficulty.enum.ts';

import type { SudokuConfigInterface } from '../interface/sudoku-config.interface.ts';

export const defaultSudokuConfig: SudokuConfigInterface = {
    difficulty: DifficultyEnum.Newbie,
    random: Math.random,
    fieldSize: 9,
    fieldGroupWidth: 3,
    fieldGroupHeight: 3,
    blankCellValue: 0,
    difficultyBlankCells: {
        [DifficultyEnum.Newbie]: 10,
        [DifficultyEnum.Easy]: 30,
        [DifficultyEnum.Medium]: 40,
        [DifficultyEnum.Hard]: 50,
        [DifficultyEnum.Nightmare]: 59,
        [DifficultyEnum.Hell]: 64,
        [DifficultyEnum.Infinity]: 81
    }
};
