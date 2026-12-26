import type { DifficultyEnum } from '../enum/difficulty.enum.ts';
import type { SeededRandomType } from '@suuudokuuu/solver-core';

export interface SudokuConfigInterface {
    difficulty: DifficultyEnum;
    fieldSize: number;
    fieldGroupWidth: number;
    fieldGroupHeight: number;
    blankCellValue: number;
    difficultyBlankCells: Record<DifficultyEnum, number>;
    random: SeededRandomType;
}
