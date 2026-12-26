import { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { GRID_CELL_COUNT } from '../../@generic/constant/grid-cell-count.constant.ts';
import { SharedPayloadKindEnum } from '../../@generic/enum/shared-payload-kind.enum.ts';
import { TimelineEventKindEnum } from '../../@generic/enum/timeline-event-kind.enum.ts';
import { TIMELINE_EVENTS_FORMAT } from '../constant/timeline-events-format.constant.ts';
import { aggregateTrailerCodec } from '../util/aggregate-trailer-codec.util.ts';
import { base64urlCodec } from '../util/base64url-codec.util.ts';
import { givensCodec } from '../util/givens-codec.util.ts';
import { handoffExtrasCodec } from '../util/handoff-extras-codec.util.ts';
import { headerCodec } from '../util/header-codec.util.ts';
import { hintTrailerCodec } from '../util/hint-trailer-codec.util.ts';
import { metadataTrailerCodec } from '../util/metadata-trailer-codec.util.ts';
import { removeCellEventsFromField } from '../util/remove-cell-events-from-field.util.ts';
import { techniqueTrailerCodec } from '../util/technique-trailer-codec.util.ts';
import { timelineEventsCodec } from '../util/timeline-events-codec.util.ts';

import type { DecodedGameStateInterface } from '../../@generic/interface/decoded-game-state.interface.ts';
import type { EncodableGameStateInterface } from '../../@generic/interface/encodable-game-state.interface.ts';
import type { TimelineEventInterface } from '../../@generic/interface/timeline-event.interface.ts';

const EVENT_COUNT_LIMIT = 2 ** TIMELINE_EVENTS_FORMAT.countBits - 1;

const countCellEvents = (events: TimelineEventInterface[]): number =>
    events.filter(event => event.kind === TimelineEventKindEnum.Cell).length;

export class GameStateBinaryCodecV3 {
    encode(state: EncodableGameStateInterface): string {
        if (state.field.length !== GRID_CELL_COUNT) {
            throw new Error('Invalid sudoku field length');
        }

        if (state.timelineEvents.length > EVENT_COUNT_LIMIT) {
            throw new Error('Too many timeline events');
        }

        const events = state.kind === SharedPayloadKindEnum.Puzzle ? [] : state.timelineEvents;
        const out = new BitOutputStream();

        headerCodec.write(out, state, timelineEventsCodec.hasNonCellEvents(events));
        this.writePayloadBody(out, state, events);

        return base64urlCodec.encode(out.bytes());
    }

    decode(payload: string): DecodedGameStateInterface {
        const input = new BitInputStream(base64urlCodec.decode(payload));
        const { hasTagStream, isChallengeRun, kind, maxMistakes } = headerCodec.read(input);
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
            ...(kind === SharedPayloadKindEnum.Handoff ? handoffExtrasCodec.read(input, isChallengeRun) : handoffExtrasCodec.empty),
            ...this.readTrailers(input, kind, countCellEvents(timelineEvents))
        };
    }

    private writePayloadBody(out: BitOutputStream, state: EncodableGameStateInterface, events: TimelineEventInterface[]): void {
        const givens = removeCellEventsFromField(state.field, state.timelineEvents);

        givensCodec.write(out, givens);

        if (state.kind !== SharedPayloadKindEnum.Puzzle) {
            timelineEventsCodec.write(out, givens, events);
        }

        if (state.kind === SharedPayloadKindEnum.Handoff) {
            handoffExtrasCodec.write(out, state, state.isChallengeRun);
        }

        if (state.kind !== SharedPayloadKindEnum.Puzzle && isDefined(state.pencilCount) && isDefined(state.screenshotCount)) {
            aggregateTrailerCodec.write(out, state.pencilCount, state.screenshotCount);
        }

        metadataTrailerCodec.write(out, state);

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
        cellEventCount: number
    ): Pick<
        DecodedGameStateInterface,
        'pencilCount' | 'screenshotCount' | 'rating' | 'isRatingCeiling' | 'difficulty' | 'techniques' | 'hints'
    > {
        const aggregateTrailer = kind === SharedPayloadKindEnum.Puzzle ? aggregateTrailerCodec.empty : aggregateTrailerCodec.read(input);

        const metadataTrailer = metadataTrailerCodec.read(input);
        const techniqueTrailer = techniqueTrailerCodec.read(input, cellEventCount);
        const hintTrailer = techniqueTrailer.techniques === null ? { hints: null } : hintTrailerCodec.read(input, cellEventCount);

        return { ...aggregateTrailer, ...metadataTrailer, ...techniqueTrailer, ...hintTrailer };
    }
}
