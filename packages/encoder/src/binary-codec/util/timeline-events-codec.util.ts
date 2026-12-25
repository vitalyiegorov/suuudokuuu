import { isDefined } from '@rnw-community/shared';

import { BIT_ENCODING } from '../../@generic/constant/bit-encoding.constant';
import { TimelineEventKindEnum } from '../../@generic/enum/timeline-event-kind.enum';
import { isValidCellIndex } from '../../@generic/util/is-valid-cell-index.util';
import { isValidCellValue } from '../../@generic/util/is-valid-cell-value.util';
import { TIMELINE_EVENTS_FORMAT } from '../constant/timeline-events-format.constant';

import { cellPositionsCodec } from './cell-positions-codec.util';
import { collectEmptyCells } from './collect-empty-cells.util';
import { packedValuesCodec } from './packed-values-codec.util';
import { varintCodec } from './varint-codec.util';

import type { TimelineEventInterface } from '../../@generic/interface/timeline-event.interface';
import type { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

const TIMESTAMP_SMALL_BITS = 6;
const TIMESTAMP_LARGE_BITS = 16;

const timelineEventKindByCode: Record<number, TimelineEventKindEnum> = {
    [TimelineEventKindEnum.Cell]: TimelineEventKindEnum.Cell,
    [TimelineEventKindEnum.Pencil]: TimelineEventKindEnum.Pencil,
    [TimelineEventKindEnum.InputMode]: TimelineEventKindEnum.InputMode,
    [TimelineEventKindEnum.AutoCandidates]: TimelineEventKindEnum.AutoCandidates,
    [TimelineEventKindEnum.Mistake]: TimelineEventKindEnum.Mistake,
    [TimelineEventKindEnum.Away]: TimelineEventKindEnum.Away,
    [TimelineEventKindEnum.Return]: TimelineEventKindEnum.Return,
    [TimelineEventKindEnum.Pause]: TimelineEventKindEnum.Pause,
    [TimelineEventKindEnum.Resume]: TimelineEventKindEnum.Resume,
    [TimelineEventKindEnum.Screenshot]: TimelineEventKindEnum.Screenshot,
    [TimelineEventKindEnum.Hint]: TimelineEventKindEnum.Hint
};

interface TimelineEventStreamsInterface {
    readonly kinds: TimelineEventKindEnum[];
    readonly timestamps: number[];
    readonly cellIndexes: number[];
    readonly cellValues: number[];
    readonly payloadIndexes: number[];
    readonly payloadValues: number[];
}

const isCellPayloadKind = (kind: TimelineEventKindEnum): kind is TimelineEventKindEnum.Pencil | TimelineEventKindEnum.Mistake =>
    kind === TimelineEventKindEnum.Pencil || kind === TimelineEventKindEnum.Mistake;

const hasNonCellEvents = (events: TimelineEventInterface[]): boolean => events.some(event => event.kind !== TimelineEventKindEnum.Cell);

const writeEventTags = (out: BitOutputStream, events: TimelineEventInterface[]): void => {
    for (const event of events) {
        if (event.kind === TimelineEventKindEnum.Cell) {
            out.write(0, TIMELINE_EVENTS_FORMAT.tagCellFlagBits);
        } else {
            out.write(1, TIMELINE_EVENTS_FORMAT.tagCellFlagBits);
            out.write(event.kind - 1, TIMELINE_EVENTS_FORMAT.tagSubcodeBits);
        }
    }
};

const writeCellEvents = (out: BitOutputStream, givens: string, events: TimelineEventInterface[]): void => {
    const cellEvents = events.filter(event => event.kind === TimelineEventKindEnum.Cell);

    cellPositionsCodec.write(
        out,
        collectEmptyCells(givens),
        cellEvents.map(event => event.cellIndex),
        'Invalid timeline cell event'
    );
    packedValuesCodec.write(
        out,
        cellEvents.map(event => event.value)
    );
};

const write = (out: BitOutputStream, givens: string, events: TimelineEventInterface[], hasTagStream: boolean): void => {
    out.write(events.length, TIMELINE_EVENTS_FORMAT.countBits);

    if (hasTagStream) {
        writeEventTags(out, events);
    }

    writeCellEvents(out, givens, events);

    for (const event of events) {
        varintCodec.write(out, event.ts, TIMESTAMP_SMALL_BITS, TIMESTAMP_LARGE_BITS);
    }

    for (const event of events) {
        if (isCellPayloadKind(event.kind) && 'cellIndex' in event) {
            if (!isValidCellIndex(event.cellIndex) || !isValidCellValue(event.value)) {
                throw new Error('Invalid timeline cell payload');
            }

            out.write(event.cellIndex, BIT_ENCODING.cellIndexBits);
            out.write(event.value - 1, BIT_ENCODING.valueBits);
        }
    }
};

const readEventKinds = (input: BitInputStream, count: number, hasTagStream: boolean): TimelineEventKindEnum[] => {
    const kinds: TimelineEventKindEnum[] = [];

    for (let eventIndex = 0; eventIndex < count; eventIndex += 1) {
        const isCellEvent = !hasTagStream || input.read(TIMELINE_EVENTS_FORMAT.tagCellFlagBits) === 0;

        if (isCellEvent) {
            kinds.push(TimelineEventKindEnum.Cell);
        } else {
            const kind = timelineEventKindByCode[input.read(TIMELINE_EVENTS_FORMAT.tagSubcodeBits) + 1];
            if (!isDefined(kind)) {
                throw new Error('Unsupported timeline event kind');
            }

            kinds.push(kind);
        }
    }

    return kinds;
};

const readCellIndexes = (input: BitInputStream, field: string, cellCount: number): number[] => {
    const emptyCells = collectEmptyCells(field);

    if (cellCount > emptyCells.length) {
        throw new Error('Invalid timeline cell event count');
    }

    return cellPositionsCodec.read(input, emptyCells, cellCount, 'Invalid timeline cell event position');
};

const readEventStreams = (input: BitInputStream, field: string, kinds: TimelineEventKindEnum[]): TimelineEventStreamsInterface => {
    const cellCount = kinds.filter(kind => kind === TimelineEventKindEnum.Cell).length;
    const cellIndexes = readCellIndexes(input, field, cellCount);
    const cellValues = packedValuesCodec.read(input, cellCount);
    const timestamps = kinds.map(() => varintCodec.read(input, TIMESTAMP_SMALL_BITS, TIMESTAMP_LARGE_BITS));
    const payloadIndexes: number[] = [];
    const payloadValues: number[] = [];

    for (const kind of kinds) {
        if (isCellPayloadKind(kind)) {
            const cellIndex = input.read(BIT_ENCODING.cellIndexBits);
            const value = input.read(BIT_ENCODING.valueBits) + 1;

            if (!isValidCellIndex(cellIndex) || !isValidCellValue(value)) {
                throw new Error('Invalid timeline cell payload');
            }

            payloadIndexes.push(cellIndex);
            payloadValues.push(value);
        }
    }

    return { kinds, timestamps, cellIndexes, cellValues, payloadIndexes, payloadValues };
};

const buildEvents = (streams: TimelineEventStreamsInterface): TimelineEventInterface[] => {
    const events: TimelineEventInterface[] = [];
    let cellEventIndex = 0;
    let payloadEventIndex = 0;

    streams.kinds.forEach((kind, eventIndex) => {
        const ts = streams.timestamps[eventIndex];

        if (kind === TimelineEventKindEnum.Cell) {
            events.push({ kind, cellIndex: streams.cellIndexes[cellEventIndex], value: streams.cellValues[cellEventIndex], ts });
            cellEventIndex += 1;

            return;
        }

        if (isCellPayloadKind(kind)) {
            events.push({
                kind,
                cellIndex: streams.payloadIndexes[payloadEventIndex],
                value: streams.payloadValues[payloadEventIndex],
                ts
            });
            payloadEventIndex += 1;

            return;
        }

        events.push({ kind, ts });
    });

    return events;
};

const read = (input: BitInputStream, field: string, hasTagStream: boolean): TimelineEventInterface[] => {
    const count = input.read(TIMELINE_EVENTS_FORMAT.countBits);
    const kinds = readEventKinds(input, count, hasTagStream);

    return buildEvents(readEventStreams(input, field, kinds));
};

export const timelineEventsCodec = { hasNonCellEvents, read, write } as const;
