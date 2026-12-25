import { HELL_CORPUS } from '../constant/hell-corpus.constant';

import { getCorpusRecord } from './get-corpus-record.util';

import type { RatedCorpusPuzzleInterface } from '../interface/rated-corpus-puzzle.interface';

export const getHellCorpusRecord = (index: number): RatedCorpusPuzzleInterface => getCorpusRecord(HELL_CORPUS, index);
