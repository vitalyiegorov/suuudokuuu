import { describe, expect, it } from 'bun:test';

import { BitmaskSolver } from '@suuudokuuu/solver-bitmask';
import { createSeededRandom, UNIQUENESS_COUNT_LIMIT } from '@suuudokuuu/solver-core';

import { Sudoku } from '../../src/sudoku/class/sudoku.class.ts';
import { defaultSudokuConfig } from '../../src/sudoku/constant/default-sudoku-config.constant.ts';
import { DifficultyEnum } from '../../src/sudoku/enum/difficulty.enum.ts';
import { fieldToGrid } from '../../src/sudoku/util/field-to-grid.util.ts';

const seed = 20260823;

describe('Sudoku - Generated Puzzle Uniqueness', () => {
    it.each([DifficultyEnum.Newbie, DifficultyEnum.Easy, DifficultyEnum.Medium, DifficultyEnum.Hard, DifficultyEnum.Nightmare])(
        'generates exactly one solution for %s with a fixed seed',
        difficulty => {
            const sudoku = new Sudoku({ ...defaultSudokuConfig, random: createSeededRandom(seed) });

            sudoku.create(difficulty);

            expect(new BitmaskSolver().countSolutions(fieldToGrid(sudoku.Field), UNIQUENESS_COUNT_LIMIT)).toBe(1);
        }
    );
});
