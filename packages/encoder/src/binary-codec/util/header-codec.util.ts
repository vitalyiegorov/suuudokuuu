import { isDefined } from '@rnw-community/shared';

import { SharedPayloadKindEnum } from '../../@generic/enum/shared-payload-kind.enum.ts';
import { CODEC_HEADER } from '../constant/codec-header.constant.ts';
import { GAME_STATE_V3_FORMAT } from '../constant/game-state-v3-format.constant.ts';

import { clampToRange } from './clamp-to-range.util.ts';

import type { DecodedGameStateInterface } from '../../@generic/interface/decoded-game-state.interface.ts';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

type HeaderInterface = Pick<DecodedGameStateInterface, 'isChallengeRun' | 'kind' | 'maxMistakes'>;

const payloadKindByCode: Record<number, SharedPayloadKindEnum> = {
    [SharedPayloadKindEnum.Puzzle]: SharedPayloadKindEnum.Puzzle,
    [SharedPayloadKindEnum.Handoff]: SharedPayloadKindEnum.Handoff,
    [SharedPayloadKindEnum.Challenge]: SharedPayloadKindEnum.Challenge
};

const write = (out: BitOutputStream, { isChallengeRun, kind, maxMistakes }: HeaderInterface, hasTagStream: boolean): void => {
    out.write(GAME_STATE_V3_FORMAT.version, CODEC_HEADER.versionBits);
    out.write(kind, GAME_STATE_V3_FORMAT.payloadKindBits);
    out.write(hasTagStream ? 1 : 0, GAME_STATE_V3_FORMAT.hasTagStreamBits);
    out.write(isChallengeRun ? 1 : 0, GAME_STATE_V3_FORMAT.isChallengeRunBits);
    out.write(clampToRange(maxMistakes, CODEC_HEADER.maxMistakesLimit), CODEC_HEADER.maxMistakesBits);
};

const read = (input: BitInputStream): HeaderInterface & { readonly hasTagStream: boolean } => {
    if (input.read(CODEC_HEADER.versionBits) !== GAME_STATE_V3_FORMAT.version) {
        throw new Error('Unsupported game state version');
    }

    const kind = payloadKindByCode[input.read(GAME_STATE_V3_FORMAT.payloadKindBits)];

    if (!isDefined(kind)) {
        throw new Error('Unsupported shared payload kind');
    }

    return {
        kind,
        hasTagStream: input.read(GAME_STATE_V3_FORMAT.hasTagStreamBits) === 1,
        isChallengeRun: input.read(GAME_STATE_V3_FORMAT.isChallengeRunBits) === 1,
        maxMistakes: input.read(CODEC_HEADER.maxMistakesBits)
    };
};

export const headerCodec = { read, write } as const;
