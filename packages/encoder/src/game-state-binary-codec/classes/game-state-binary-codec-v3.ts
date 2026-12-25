import { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { CODEC_HEADER } from '../../@generic/constants/codec-header.constant';
import { GAME_STATE_V3_FORMAT } from '../../@generic/constants/game-state-v3-format.constant';
import { GRID_CELL_COUNT } from '../../@generic/constants/grid-cell-count.constant';
import { TIMELINE_EVENTS_FORMAT } from '../../@generic/constants/timeline-events-format.constant';
import { SharedPayloadKindEnum } from '../../@generic/enums/shared-payload-kind.enum';
import { aggregateTrailerCodec } from '../../@generic/utils/aggregate-trailer-codec.util';
import { base64urlCodec } from '../../@generic/utils/base64url-codec.util';
import { clampToRange } from '../../@generic/utils/clamp-to-range.util';
import { countCellEvents } from '../../@generic/utils/count-cell-events.util';
import { givensCodec } from '../../@generic/utils/givens-codec.util';
import { handoffExtrasCodec } from '../../@generic/utils/handoff-extras-codec.util';
import { hasNonCellEvents } from '../../@generic/utils/has-non-cell-events.util';
import { hintTrailerCodec } from '../../@generic/utils/hint-trailer-codec.util';
import { metadataTrailerCodec } from '../../@generic/utils/metadata-trailer-codec.util';
import { removeCellEventsFromField } from '../../@generic/utils/remove-cell-events-from-field.util';
import { techniqueTrailerCodec } from '../../@generic/utils/technique-trailer-codec.util';
import { timelineEventsCodec } from '../../@generic/utils/timeline-events-codec.util';

import type { DecodedGameStateInterface } from '../../@generic/interfaces/decoded-game-state.interface';
import type { EncodableGameStateInterface } from '../../@generic/interfaces/encodable-game-state.interface';
import type { TimelineEventInterface } from '../../@generic/interfaces/timeline-event.interface';

const EVENT_COUNT_LIMIT = 2 ** TIMELINE_EVENTS_FORMAT.countBits - 1;

const payloadKindByCode: Record<number, SharedPayloadKindEnum> = {
    [SharedPayloadKindEnum.Puzzle]: SharedPayloadKindEnum.Puzzle,
    [SharedPayloadKindEnum.Handoff]: SharedPayloadKindEnum.Handoff,
    [SharedPayloadKindEnum.Challenge]: SharedPayloadKindEnum.Challenge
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

        return base64urlCodec.encode(out.bytes());
    }

    decode(payload: string): DecodedGameStateInterface {
        const input = new BitInputStream(base64urlCodec.decode(payload));

        const version = input.read(CODEC_HEADER.versionBits);
        if (version !== GAME_STATE_V3_FORMAT.version) {
            throw new Error('Unsupported game state version');
        }

        const kind = this.readPayloadKind(input);
        const hasTagStream = input.read(GAME_STATE_V3_FORMAT.hasTagStreamBits) === 1;
        const isChallengeRun = input.read(GAME_STATE_V3_FORMAT.isChallengeRunBits) === 1;
        const maxMistakes = input.read(CODEC_HEADER.maxMistakesBits);
        const field = givensCodec.read(input);
        const timelineEvents = kind === SharedPayloadKindEnum.Puzzle ? [] : timelineEventsCodec.read(input, field, hasTagStream);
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

        givensCodec.write(out, givens);

        if (state.kind !== SharedPayloadKindEnum.Puzzle) {
            timelineEventsCodec.write(out, givens, events, hasTagStream);
        }

        if (state.kind === SharedPayloadKindEnum.Handoff) {
            handoffExtrasCodec.write(out, state, state.isChallengeRun);
        }

        if (state.kind !== SharedPayloadKindEnum.Puzzle && isDefined(state.pencilCount) && isDefined(state.screenshotCount)) {
            aggregateTrailerCodec.write(out, state.pencilCount, state.screenshotCount);
        }

        metadataTrailerCodec.write(out, state.rating, state.isRatingCeiling, state.difficulty);

        const cellEventCount = countCellEvents(events);

        if (isNotEmptyArray(state.techniques) && cellEventCount > 0) {
            techniqueTrailerCodec.write(out, state.techniques, cellEventCount);

            if (isDefined(state.hints) && state.hints.includes(true)) {
                hintTrailerCodec.write(out, state.hints, cellEventCount);
            }
        }
    }

    private readTrailers(
        input: BitInputStream,
        kind: SharedPayloadKindEnum,
        isChallengeRun: boolean,
        cellEventCount: number
    ): Omit<DecodedGameStateInterface, 'elapsedTime' | 'field' | 'isChallengeRun' | 'kind' | 'maxMistakes' | 'timelineEvents'> {
        const handoffExtras =
            kind === SharedPayloadKindEnum.Handoff ? handoffExtrasCodec.read(input, isChallengeRun) : handoffExtrasCodec.empty;
        const aggregateTrailer = kind === SharedPayloadKindEnum.Puzzle ? aggregateTrailerCodec.empty : aggregateTrailerCodec.read(input);

        const metadataTrailer = metadataTrailerCodec.read(input);
        const techniqueTrailer = techniqueTrailerCodec.read(input, cellEventCount);
        const hintTrailer = techniqueTrailer.techniques === null ? { hints: null } : hintTrailerCodec.read(input, cellEventCount);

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
