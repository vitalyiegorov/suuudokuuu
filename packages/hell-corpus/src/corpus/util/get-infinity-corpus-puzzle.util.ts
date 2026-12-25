import { INFINITY_CORPUS } from '../constant/infinity-corpus.constant';

import { getCorpusRecord } from './get-corpus-record.util';

import type { RatedCorpusPuzzleInterface } from '../interface/rated-corpus-puzzle.interface';

export const getInfinityCorpusPuzzle = (index: number): RatedCorpusPuzzleInterface => getCorpusRecord(INFINITY_CORPUS, index);
