import { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { CODEC_HEADER } from '../../@generic/constants/codec-header.constant';
import { GAME_STATE_V3_FORMAT } from '../../@generic/constants/game-state-v3-format.constant';
import { GRID_CELL_COUNT } from '../../@generic/constants/grid-cell-count.constant';
import { TIMELINE_EVENTS_FORMAT } from '../../@generic/constants/timeline-events-format.constant';
import { SharedPayloadKindEnum } from '../../@generic/enums/shared-payload-kind.enum';
import {
    type AggregateTrailerInterface,
    emptyAggregateTrailer,
    readAggregateTrailer,
    writeAggregateTrailer
} from '../../@generic/utils/aggregate-trailer-codec.util';
import { base64urlToBytes } from '../../@generic/utils/base64url-to-bytes.util';
import { bytesToBase64url } from '../../@generic/utils/bytes-to-base64url.util';
import { clampToRange } from '../../@generic/utils/clamp-to-range.util';
import { readGivens, writeGivens } from '../../@generic/utils/givens-codec.util';
import {
    type HandoffExtrasInterface,
    emptyHandoffExtras,
    readHandoffExtras,
    writeHandoffExtras
} from '../../@generic/utils/handoff-extras-codec.util';
import { type HintTrailerInterface, readHintTrailer, writeHintTrailer } from '../../@generic/utils/hint-trailer-codec.util';
import { type MetadataTrailerInterface, readMetadataTrailer, writeMetadataTrailer } from '../../@generic/utils/metadata-trailer-codec.util';
import {
    type TechniqueTrailerInterface,
    readTechniqueTrailer,
    writeTechniqueTrailer
} from '../../@generic/utils/technique-trailer-codec.util';
import {
    countCellEvents,
    hasNonCellEvents,
    readTimelineEvents,
    removeCellEventsFromField,
    writeTimelineEvents
} from '../../@generic/utils/timeline-event-stream-codec.util';

import type { DecodedGameStateInterface } from '../../@generic/interfaces/decoded-game-state.interface';
import type { TimelineEventInterface } from '../../@generic/interfaces/timeline-event.interface';

const EVENT_COUNT_LIMIT = 2 ** TIMELINE_EVENTS_FORMAT.countBits - 1;

const payloadKindByCode: Record<number, SharedPayloadKindEnum> = {
    [SharedPayloadKindEnum.Puzzle]: SharedPayloadKindEnum.Puzzle,
    [SharedPayloadKindEnum.Handoff]: SharedPayloadKindEnum.Handoff,
    [SharedPayloadKindEnum.Challenge]: SharedPayloadKindEnum.Challenge
};

export type EncodableGameStateInterface = Omit<DecodedGameStateInterface, 'elapsedTime' | 'techniques' | 'hints'> & {
    readonly techniques?: (number | null)[];
    readonly hints?: boolean[];
};

export class GameStateBinaryCodecV3 {
    encode(state: EncodableGameStateInterface): string {
        if (state.field.length !== GRID_CELL_COUNT) {
            throw new Error('Invalid sudoku field length');
        }

        if (state.timelineEvents.length > EVENT_COUNT_LIMIT) {
            throw new Error('Too many timeline events');
        }

        const events = state.kind === SharedPayloadKindEnum.Puzzle ? [] : state.timelineEvents;
        const hasTagStream = hasNonCellEvents(events);
        const out = new BitOutputStream();

        this.writeHeader(out, state, hasTagStream);
        this.writePayloadBody(out, state, events, hasTagStream);

        return bytesToBase64url(out.bytes());
    }

    decode(payload: string): DecodedGameStateInterface {
        const input = new BitInputStream(base64urlToBytes(payload));

        const version = input.read(CODEC_HEADER.versionBits);
        if (version !== GAME_STATE_V3_FORMAT.version) {
            throw new Error('Unsupported game state version');
        }

        const kind = this.readPayloadKind(input);
        const hasTagStream = input.read(GAME_STATE_V3_FORMAT.hasTagStreamBits) === 1;
        const isChallengeRun = input.read(GAME_STATE_V3_FORMAT.isChallengeRunBits) === 1;
        const maxMistakes = input.read(CODEC_HEADER.maxMistakesBits);
        const field = readGivens(input);
        const timelineEvents = kind === SharedPayloadKindEnum.Puzzle ? [] : readTimelineEvents(input, field, hasTagStream);
        const elapsedTime = timelineEvents.reduce((total, event) => total + event.ts, 0);

        return {
            field,
            timelineEvents,
            kind,
            maxMistakes,
            elapsedTime,
            isChallengeRun,
            ...this.readTrailers(input, kind, isChallengeRun, countCellEvents(timelineEvents))
        };
    }

    private writeHeader(out: BitOutputStream, state: EncodableGameStateInterface, hasTagStream: boolean): void {
        out.write(GAME_STATE_V3_FORMAT.version, CODEC_HEADER.versionBits);
        out.write(state.kind, GAME_STATE_V3_FORMAT.payloadKindBits);
        out.write(hasTagStream ? 1 : 0, GAME_STATE_V3_FORMAT.hasTagStreamBits);
        out.write(state.isChallengeRun ? 1 : 0, GAME_STATE_V3_FORMAT.isChallengeRunBits);
        out.write(clampToRange(state.maxMistakes, CODEC_HEADER.maxMistakesLimit), CODEC_HEADER.maxMistakesBits);
    }

    private writePayloadBody(
        out: BitOutputStream,
        state: EncodableGameStateInterface,
        events: TimelineEventInterface[],
        hasTagStream: boolean
    ): void {
        const givens = removeCellEventsFromField(state.field, state.timelineEvents);

        writeGivens(out, givens);

        if (state.kind !== SharedPayloadKindEnum.Puzzle) {
            writeTimelineEvents(out, givens, events, hasTagStream);
        }

        if (state.kind === SharedPayloadKindEnum.Handoff) {
            writeHandoffExtras(out, state, state.isChallengeRun);
        }

        if (state.kind !== SharedPayloadKindEnum.Puzzle && isDefined(state.pencilCount) && isDefined(state.screenshotCount)) {
            writeAggregateTrailer(out, state.pencilCount, state.screenshotCount);
        }

        writeMetadataTrailer(out, state.rating, state.isRatingCeiling, state.difficulty);

        const cellEventCount = countCellEvents(events);

        if (isNotEmptyArray(state.techniques) && cellEventCount > 0) {
            writeTechniqueTrailer(out, state.techniques, cellEventCount);

            if (isDefined(state.hints) && state.hints.includes(true)) {
                writeHintTrailer(out, state.hints, cellEventCount);
            }
        }
    }

    private readTrailers(
        input: BitInputStream,
        kind: SharedPayloadKindEnum,
        isChallengeRun: boolean,
        cellEventCount: number
    ): HandoffExtrasInterface & AggregateTrailerInterface & MetadataTrailerInterface & TechniqueTrailerInterface & HintTrailerInterface {
        const handoffExtras = kind === SharedPayloadKindEnum.Handoff ? readHandoffExtras(input, isChallengeRun) : emptyHandoffExtras;
        const aggregateTrailer = kind === SharedPayloadKindEnum.Puzzle ? emptyAggregateTrailer : readAggregateTrailer(input);

        const metadataTrailer = readMetadataTrailer(input);
        const techniqueTrailer = readTechniqueTrailer(input, cellEventCount);
        const hintTrailer = techniqueTrailer.techniques === null ? { hints: null } : readHintTrailer(input, cellEventCount);

        return { ...handoffExtras, ...aggregateTrailer, ...metadataTrailer, ...techniqueTrailer, ...hintTrailer };
    }

    private readPayloadKind(input: BitInputStream): SharedPayloadKindEnum {
        const kind = payloadKindByCode[input.read(GAME_STATE_V3_FORMAT.payloadKindBits)];

        if (!isDefined(kind)) {
            throw new Error('Unsupported shared payload kind');
        }

        return kind;
    }
}
