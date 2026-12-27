import { describe, expect, it } from 'bun:test';

import { DifficultyEnum, Sudoku } from '@suuudokuuu/generator';

import { forgeDailyPuzzle } from '../../src/daily/util/forge-daily-puzzle.util.ts';
import { getDailyDifficulty } from '../../src/daily/util/get-daily-difficulty.util.ts';
import { getDailyPuzzleSeed } from '../../src/daily/util/get-daily-puzzle-seed.util.ts';
import { forgeSerializablePuzzle } from '../../src/forge/util/forge-serializable-puzzle.util.ts';

const corpusSeed = 172_000;

describe('forgeSerializablePuzzle', () => {
    it('serializes the daily board, its rating and a matching solution', () => {
        const dateString = '2026-10-11';
        const expected = forgeDailyPuzzle(dateString);
        const result = forgeSerializablePuzzle(getDailyDifficulty(dateString), getDailyPuzzleSeed(dateString));

        expect(result.sudokuString).toBe(expected.sudoku.toString());
        expect(result.rating).toBe(expected.rating);
        expect(Sudoku.fromPuzzleAndSolution(result.sudokuString, result.solutionString).FullField).toEqual(expected.sudoku.FullField);
        expect(JSON.parse(JSON.stringify(result))).toEqual(result);
    });

    it('serializes corpus tiers', () => {
        for (const difficulty of [DifficultyEnum.Hell, DifficultyEnum.Infinity]) {
            const result = forgeSerializablePuzzle(difficulty, corpusSeed);

            expect(Sudoku.fromPuzzleAndSolution(result.sudokuString, result.solutionString).toString()).toBe(result.sudokuString);
        }
    });
});
