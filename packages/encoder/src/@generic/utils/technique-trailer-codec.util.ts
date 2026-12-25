import { isDefined } from '@rnw-community/shared';

import { TECHNIQUE_TRAILER_FORMAT } from '../constants/technique-trailer-format.constant';

import { clampToRange } from './clamp-to-range.util';

import type { DecodedGameStateInterface } from '../interfaces/decoded-game-state.interface';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const TECHNIQUE_CODE_UNKNOWN = TECHNIQUE_TRAILER_FORMAT.codeMax + 1;

export type TechniqueTrailerInterface = Pick<DecodedGameStateInterface, 'techniques'>;

const emptyTechniqueTrailer: TechniqueTrailerInterface = { techniques: null };

export const getTechniqueTrailerBits = (cellEventCount: number): number =>
    TECHNIQUE_TRAILER_FORMAT.versionBits + cellEventCount * TECHNIQUE_TRAILER_FORMAT.codeBits;

const toTechniqueCode = (technique: number | null | undefined): number =>
    isDefined(technique) ? clampToRange(technique, TECHNIQUE_TRAILER_FORMAT.codeMax) : TECHNIQUE_CODE_UNKNOWN;

const fromTechniqueCode = (code: number): number | null => (code === TECHNIQUE_CODE_UNKNOWN ? null : code);

export const writeTechniqueTrailer = (out: BitOutputStream, techniques: (number | null)[], cellEventCount: number): void => {
    out.write(TECHNIQUE_TRAILER_FORMAT.versionV1, TECHNIQUE_TRAILER_FORMAT.versionBits);

    for (let cellEventIndex = 0; cellEventIndex < cellEventCount; cellEventIndex += 1) {
        out.write(toTechniqueCode(techniques[cellEventIndex]), TECHNIQUE_TRAILER_FORMAT.codeBits);
    }
};

export const readTechniqueTrailer = (input: BitInputStream, cellEventCount: number): TechniqueTrailerInterface => {
    const positionBeforeTrailer = input.position;

    if (cellEventCount === 0 || input.length - positionBeforeTrailer < getTechniqueTrailerBits(cellEventCount)) {
        return emptyTechniqueTrailer;
    }

    if (input.read(TECHNIQUE_TRAILER_FORMAT.versionBits) !== TECHNIQUE_TRAILER_FORMAT.versionV1) {
        input.seek(positionBeforeTrailer);

        return emptyTechniqueTrailer;
    }

    return { techniques: Array.from({ length: cellEventCount }, () => fromTechniqueCode(input.read(TECHNIQUE_TRAILER_FORMAT.codeBits))) };
};
