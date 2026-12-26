import { describe, expect, it } from 'bun:test';

import { BitmaskSolver } from '@suuudokuuu/solver-bitmask';
import { GRID_CELL_COUNT, UNIQUENESS_COUNT_LIMIT, createSeededRandom, parseGridString } from '@suuudokuuu/solver-core';

import { HELL_CORPUS_MAXIMUM_GIVEN_COUNT } from '../../src/corpus/constant/hell-corpus-maximum-given-count.constant.ts';
import { HELL_CORPUS_MINIMUM_GIVEN_COUNT } from '../../src/corpus/constant/hell-corpus-minimum-given-count.constant.ts';
import { HELL_CORPUS_MINIMUM_RATING } from '../../src/corpus/constant/hell-corpus-minimum-rating.constant.ts';
import { pickHellPuzzleRecord } from '../../src/corpus/util/pick-hell-puzzle-record.util.ts';

const DETERMINISM_SEED = 2026;
const SEED_SAMPLE_COUNT = 20;
const SAMPLE_SEED = 31;

const countGivens = (puzzle: string): number => puzzle.split('').filter(character => character !== '0').length;

describe('pickHellPuzzleRecord', () => {
    it('is deterministic for a given seed', () => {
        const first = pickHellPuzzleRecord(createSeededRandom(DETERMINISM_SEED));
        const second = pickHellPuzzleRecord(createSeededRandom(DETERMINISM_SEED));

        expect(first).toEqual(second);
    });

    it('produces different puzzles for different seeds', () => {
        const outputs = new Set(
            Array.from({ length: SEED_SAMPLE_COUNT }, (_, seed) => pickHellPuzzleRecord(createSeededRandom(seed)).puzzle)
        );

        expect(outputs.size).toBeGreaterThan(1);
    });

    it('returns a uniquely-solvable puzzle rated at or above the minimum', () => {
        const { puzzle, rating } = pickHellPuzzleRecord(createSeededRandom(SAMPLE_SEED));
        const bitmaskSolver = new BitmaskSolver();

        expect(puzzle).toHaveLength(GRID_CELL_COUNT);
        expect(countGivens(puzzle)).toBeGreaterThanOrEqual(HELL_CORPUS_MINIMUM_GIVEN_COUNT);
        expect(countGivens(puzzle)).toBeLessThanOrEqual(HELL_CORPUS_MAXIMUM_GIVEN_COUNT);
        expect(bitmaskSolver.countSolutions(parseGridString(puzzle), UNIQUENESS_COUNT_LIMIT)).toBe(1);
        expect(rating).toBeGreaterThanOrEqual(HELL_CORPUS_MINIMUM_RATING);
    });
});
