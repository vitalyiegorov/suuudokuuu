import { BitInputStream } from '@thi.ng/bitstream';

import { BIT_ENCODING } from '../../@generic/constant/bit-encoding.constant.ts';
import { CODEC_HEADER } from '../constant/codec-header.constant.ts';
import { GAME_STATE_V2_FORMAT } from '../constant/game-state-v2-format.constant.ts';

import { base64urlCodec } from './base64url-codec.util.ts';
import { cellPositionsCodec } from './cell-positions-codec.util.ts';
import { collectEmptyCells } from './collect-empty-cells.util.ts';
import { givensCodec } from './givens-codec.util.ts';
import { packedValuesCodec } from './packed-values-codec.util.ts';

import type { SolutionStepInterface } from '../../@generic/interface/solution-step.interface.ts';

const readSteps = (input: BitInputStream, field: string): SolutionStepInterface[] => {
    const emptyCells = collectEmptyCells(field);

    const count = input.read(GAME_STATE_V2_FORMAT.stepCountBits);
    if (count > emptyCells.length) {
        throw new Error('Invalid solution step count');
    }

    const cellIndexes = cellPositionsCodec.read(input, emptyCells, count);
    const values = packedValuesCodec.read(input, count);

    return cellIndexes.map((cellIndex, stepIndex) => ({
        cellIndex,
        value: values[stepIndex] ?? 0,
        ts: input.read(BIT_ENCODING.timestampBits)
    }));
};

export const decodeGameStateV2 = (payload: string): [string, SolutionStepInterface[], number, boolean, number] => {
    const input = new BitInputStream(base64urlCodec.decode(payload));

    const version = input.read(CODEC_HEADER.versionBits);
    if (version !== GAME_STATE_V2_FORMAT.version) {
        throw new Error('Unsupported game state version');
    }

    const isChallenge = input.read(1) === 1;
    input.read(GAME_STATE_V2_FORMAT.reservedBits);

    const maxMistakes = input.read(CODEC_HEADER.maxMistakesBits);
    const field = givensCodec.read(input);
    const steps = isChallenge ? readSteps(input, field) : [];
    const elapsedTime = steps.reduce((total, step) => total + step.ts, 0);

    return [field, steps, maxMistakes, isChallenge, elapsedTime];
};
