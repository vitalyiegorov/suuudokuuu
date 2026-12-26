import { HELL_CORPUS_SIZE } from '../constant/hell-corpus-size.constant.ts';

import { getHellCorpusRecord } from './get-hell-corpus-record.util.ts';
import { pickRatedCorpusPuzzle } from './pick-rated-corpus-puzzle.util.ts';

import type { RatedCorpusPuzzleInterface } from '../interface/rated-corpus-puzzle.interface.ts';
import type { SeededRandomType } from '@suuudokuuu/solver-core';

export const pickHellPuzzleRecord = (random: SeededRandomType): RatedCorpusPuzzleInterface =>
    pickRatedCorpusPuzzle(HELL_CORPUS_SIZE, getHellCorpusRecord, random);
