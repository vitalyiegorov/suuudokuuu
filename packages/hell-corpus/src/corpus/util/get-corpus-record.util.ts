import { isNumber } from "@rnw-community/shared";

import { decodeBase64Bytes } from "./decode-base64-bytes.util.ts";
import { decodeHellCorpusRecord } from "./decode-hell-corpus-record.util.ts";

import type { CorpusRecordLookupInterface } from "../interface/corpus-record-lookup.interface.ts";
import type { RatedCorpusPuzzleInterface } from "../interface/rated-corpus-puzzle.interface.ts";

export const getCorpusRecord = (
  lookup: CorpusRecordLookupInterface,
  index: number,
): RatedCorpusPuzzleInterface => {
  const { corpusBase64, recordBytes } = lookup;
  const recordBase64Length = Math.ceil(recordBytes / 3) * 4;
  const corpusSize = corpusBase64.length / recordBase64Length;
  const isValidIndex = Number.isInteger(index) && index >= 0 && index < corpusSize;
  if (!isValidIndex) {
    throw new Error(
      `Corpus index must be an integer between 0 and ${corpusSize - 1}, received ${index}`,
    );
  }

  const recordStart = index * recordBase64Length;
  const recordBase64 = corpusBase64.slice(recordStart, recordStart + recordBase64Length);

  const { puzzle, rating, isCeiling } = decodeHellCorpusRecord(
    decodeBase64Bytes(recordBase64),
    recordBytes,
  );

  if (!isNumber(rating)) {
    throw new Error(`Corpus record at index ${index} is missing its rating`);
  }

  return { puzzle, rating, isCeiling };
};
