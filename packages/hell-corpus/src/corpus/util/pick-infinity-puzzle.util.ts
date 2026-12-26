import { INFINITY_CORPUS_SIZE } from '../constant/infinity-corpus-size.constant.ts';

import { getInfinityCorpusPuzzle } from './get-infinity-corpus-puzzle.util.ts';
import { pickRatedCorpusPuzzle } from './pick-rated-corpus-puzzle.util.ts';

import type { RatedCorpusPuzzleInterface } from '../interface/rated-corpus-puzzle.interface.ts';
import type { SeededRandomType } from '@suuudokuuu/solver-core';

export const pickInfinityPuzzle = (random: SeededRandomType): RatedCorpusPuzzleInterface =>
    pickRatedCorpusPuzzle(INFINITY_CORPUS_SIZE, getInfinityCorpusPuzzle, random);
