import { HELL_CORPUS } from "../constant/hell-corpus.constant.ts";

import { getCorpusRecord } from "./get-corpus-record.util.ts";

import type { RatedCorpusPuzzleInterface } from "../interface/rated-corpus-puzzle.interface.ts";

export const getHellCorpusRecord = (index: number): RatedCorpusPuzzleInterface =>
  getCorpusRecord(HELL_CORPUS, index);
