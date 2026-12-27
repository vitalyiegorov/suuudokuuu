import { INFINITY_CORPUS } from "../constant/infinity-corpus.constant.ts";

import { getCorpusRecord } from "./get-corpus-record.util.ts";

import type { RatedCorpusPuzzleInterface } from "../interface/rated-corpus-puzzle.interface.ts";

export const getInfinityCorpusPuzzle = (index: number): RatedCorpusPuzzleInterface =>
  getCorpusRecord(INFINITY_CORPUS, index);
