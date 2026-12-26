import { describe, expect, it } from 'bun:test';

import { SharedPayloadKindEnum } from '../../src/@generic/enum/shared-payload-kind.enum.ts';
import { TimelineEventKindEnum } from '../../src/@generic/enum/timeline-event-kind.enum.ts';
import { GameStateBinaryCodecV3 } from '../../src/binary-codec/class/game-state-binary-codec-v3.class.ts';
import { givens } from '../@generic/constant/givens.constant.ts';
import { solvedBoard } from '../@generic/constant/solved-board.constant.ts';

import type { EncodableGameStateInterface } from '../../src/@generic/interface/encodable-game-state.interface.ts';
import type { TimelineEventInterface } from '../../src/@generic/interface/timeline-event.interface.ts';

const encodePuzzle = (codec: GameStateBinaryCodecV3, maxMistakes: number, timelineEvents: TimelineEventInterface[] = []): string =>
    codec.encode({
        field: givens,
        timelineEvents,
        kind: SharedPayloadKindEnum.Puzzle,
        maxMistakes,
        isChallengeRun: false,
        score: 0,
        candidates: {},
        anchorSeconds: 0,
        pencilCount: 0,
        screenshotCount: 0,
        rating: 0,
        isRatingCeiling: false,
        difficulty: null
    });

describe('GameStateBinaryCodecV3 puzzle payloads', () => {
    const codec = new GameStateBinaryCodecV3();

    it('should round-trip the givens field', () => {
        expect.assertions(1);

        expect(codec.decode(encodePuzzle(codec, 3)).field).toBe(givens);
    });

    it('should round-trip the payload kind and max mistakes', () => {
        expect.assertions(2);

        const decoded = codec.decode(encodePuzzle(codec, 99));

        expect(decoded.kind).toBe(SharedPayloadKindEnum.Puzzle);
        expect(decoded.maxMistakes).toBe(99);
    });

    it('should clamp max mistakes above the encodable limit', () => {
        expect.assertions(1);

        expect(codec.decode(encodePuzzle(codec, 999)).maxMistakes).toBe(255);
    });

    it('should carry no events for a puzzle payload even when events are passed', () => {
        expect.assertions(2);

        const decoded = codec.decode(encodePuzzle(codec, 3, [{ kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 5 }]));

        expect(decoded.timelineEvents).toStrictEqual([]);
        expect(decoded.elapsedTime).toBe(0);
    });

    it('should throw for a field of the wrong length', () => {
        expect.assertions(1);

        expect(() =>
            codec.encode({
                field: '.'.repeat(80),
                timelineEvents: [],
                kind: SharedPayloadKindEnum.Puzzle,
                maxMistakes: 3,
                isChallengeRun: false,
                score: 0,
                candidates: {},
                anchorSeconds: 0,
                pencilCount: 0,
                screenshotCount: 0,
                rating: 0,
                isRatingCeiling: false,
                difficulty: null
            })
        ).toThrow('Invalid sudoku field length');
    });

    it('should produce only url path safe characters', () => {
        expect.assertions(1);

        expect(encodePuzzle(codec, 3)).toMatch(/^[\w-]*$/u);
    });
});
const BlankCell = '.';

const buildCellEvents = (count: number, ts: number): TimelineEventInterface[] => {
    const events: TimelineEventInterface[] = [];

    for (let cellIndex = 0; cellIndex < givens.length && events.length < count; cellIndex += 1) {
        if (givens.charAt(cellIndex) === BlankCell) {
            events.push({ kind: TimelineEventKindEnum.Cell, cellIndex, value: parseInt(solvedBoard.charAt(cellIndex), 10), ts });
        }
    }

    return events;
};

const encodeChallenge = (codec: GameStateBinaryCodecV3, timelineEvents: TimelineEventInterface[]): string =>
    codec.encode({
        field: givens,
        timelineEvents,
        kind: SharedPayloadKindEnum.Challenge,
        maxMistakes: 3,
        isChallengeRun: true,
        score: 0,
        candidates: {},
        anchorSeconds: 0,
        pencilCount: 0,
        screenshotCount: 0,
        rating: 0,
        isRatingCeiling: false,
        difficulty: null
    });

describe('GameStateBinaryCodecV3 challenge payloads', () => {
    const codec = new GameStateBinaryCodecV3();

    it('should round-trip cell events', () => {
        expect.assertions(1);

        const events = buildCellEvents(5, 10);

        expect(codec.decode(encodeChallenge(codec, events)).timelineEvents).toStrictEqual(events);
    });

    it('should report elapsed time as the sum of every timestamp', () => {
        expect.assertions(1);

        expect(codec.decode(encodeChallenge(codec, buildCellEvents(4, 10))).elapsedTime).toBe(40);
    });

    it('should round-trip an away and return marker pair', () => {
        expect.assertions(1);

        const events: TimelineEventInterface[] = [
            ...buildCellEvents(1, 10),
            { kind: TimelineEventKindEnum.Away, ts: 5 },
            { kind: TimelineEventKindEnum.Return, ts: 300 }
        ];

        expect(codec.decode(encodeChallenge(codec, events)).timelineEvents).toStrictEqual(events);
    });

    it('should round-trip an away period longer than the old 255 second clamp', () => {
        expect.assertions(1);

        const events: TimelineEventInterface[] = [
            { kind: TimelineEventKindEnum.Away, ts: 0 },
            { kind: TimelineEventKindEnum.Return, ts: 4000 }
        ];

        expect(codec.decode(encodeChallenge(codec, events)).timelineEvents).toStrictEqual(events);
    });

    it('should round-trip a mistake event payload', () => {
        expect.assertions(1);

        const events: TimelineEventInterface[] = [
            { kind: TimelineEventKindEnum.Mistake, cellIndex: 80, value: 9, ts: 3 },
            ...buildCellEvents(1, 7)
        ];

        expect(codec.decode(encodeChallenge(codec, events)).timelineEvents).toStrictEqual(events);
    });

    it('should round-trip a mistake at cell index zero', () => {
        expect.assertions(1);

        const events: TimelineEventInterface[] = [{ kind: TimelineEventKindEnum.Mistake, cellIndex: 0, value: 1, ts: 3 }];

        expect(codec.decode(encodeChallenge(codec, events)).timelineEvents).toStrictEqual(events);
    });

    it('should round-trip an auto candidates marker', () => {
        expect.assertions(1);

        const events: TimelineEventInterface[] = [{ kind: TimelineEventKindEnum.AutoCandidates, ts: 12 }];

        expect(codec.decode(encodeChallenge(codec, events)).timelineEvents).toStrictEqual(events);
    });

    it('should round-trip every event kind', () => {
        expect.assertions(1);

        const events: TimelineEventInterface[] = [
            { kind: TimelineEventKindEnum.Pencil, cellIndex: 3, value: 7, ts: 1 },
            { kind: TimelineEventKindEnum.InputMode, ts: 1 },
            { kind: TimelineEventKindEnum.AutoCandidates, ts: 1 },
            { kind: TimelineEventKindEnum.Mistake, cellIndex: 4, value: 2, ts: 1 },
            { kind: TimelineEventKindEnum.Away, ts: 1 },
            { kind: TimelineEventKindEnum.Return, ts: 1 },
            { kind: TimelineEventKindEnum.Pause, ts: 1 },
            { kind: TimelineEventKindEnum.Resume, ts: 1 }
        ];

        expect(codec.decode(encodeChallenge(codec, events)).timelineEvents).toStrictEqual(events);
    });

    it('should omit the tag stream when every event is a cell event', () => {
        expect.assertions(1);

        const cellOnly = encodeChallenge(codec, buildCellEvents(5, 10));
        const withMarker = encodeChallenge(codec, [...buildCellEvents(5, 10), { kind: TimelineEventKindEnum.Away, ts: 1 }]);

        expect(cellOnly.length).toBeLessThan(withMarker.length);
    });

    it('should round-trip an empty event list', () => {
        expect.assertions(2);

        const decoded = codec.decode(encodeChallenge(codec, []));

        expect(decoded.timelineEvents).toStrictEqual([]);
        expect(decoded.elapsedTime).toBe(0);
    });

    it('should throw when the event count exceeds the encodable limit', () => {
        expect.assertions(1);

        const tooManyEvents: TimelineEventInterface[] = Array.from({ length: 1024 }, () => ({
            kind: TimelineEventKindEnum.Away,
            ts: 1
        }));

        expect(() => encodeChallenge(codec, tooManyEvents)).toThrow('Too many timeline events');
    });

    it('should throw when there are more cell events than empty cells', () => {
        expect.assertions(1);

        const duplicated: TimelineEventInterface[] = [
            { kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 1 },
            { kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 1 }
        ];

        expect(() => encodeChallenge(codec, duplicated)).toThrow('Invalid cell position');
    });

    it('should reject an invalid digit in a cell event', () => {
        const invalidDigit: TimelineEventInterface = { kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 12, ts: 1 };

        expect(() => encodeChallenge(codec, [invalidDigit])).toThrow('Invalid sudoku cell value');
    });

    it('should round-trip the is challenge run flag', () => {
        expect.assertions(1);

        expect(codec.decode(encodeChallenge(codec, [])).isChallengeRun).toBe(true);
    });
});

const encodeHandoff = (codec: GameStateBinaryCodecV3, overrides: Partial<EncodableGameStateInterface>): string =>
    codec.encode({
        field: givens,
        timelineEvents: [],
        kind: SharedPayloadKindEnum.Handoff,
        maxMistakes: 3,
        isChallengeRun: false,
        score: 0,
        candidates: {},
        anchorSeconds: 0,
        pencilCount: 0,
        screenshotCount: 0,
        rating: 0,
        isRatingCeiling: false,
        difficulty: null,
        ...overrides
    });

describe('GameStateBinaryCodecV3 handoff payloads', () => {
    const codec = new GameStateBinaryCodecV3();

    it.each([0, 1, 4095, 4096, 100000])('should round-trip a score of %s', score => {
        expect.assertions(1);

        expect(codec.decode(encodeHandoff(codec, { score })).score).toBe(score);
    });

    it('should round-trip an empty candidate map', () => {
        expect.assertions(1);

        expect(codec.decode(encodeHandoff(codec, { candidates: {} })).candidates).toStrictEqual({});
    });

    it('should round-trip a single pencilled cell', () => {
        expect.assertions(1);

        const candidates = { 2: [1, 5, 9] };

        expect(codec.decode(encodeHandoff(codec, { candidates })).candidates).toStrictEqual(candidates);
    });

    it('should drop cells whose candidate list is empty', () => {
        expect.assertions(1);

        const candidates = { 2: [1], 3: [] };

        expect(codec.decode(encodeHandoff(codec, { candidates })).candidates).toStrictEqual({ 2: [1] });
    });

    it('should round-trip a full nine value candidate mask', () => {
        expect.assertions(1);

        const candidates = { 80: [1, 2, 3, 4, 5, 6, 7, 8, 9] };

        expect(codec.decode(encodeHandoff(codec, { candidates })).candidates).toStrictEqual(candidates);
    });

    it('should round-trip candidates alongside timeline events', () => {
        expect.assertions(2);

        const candidates = { 40: [2, 6] };
        const timelineEvents = buildCellEvents(3, 8);
        const decoded = codec.decode(encodeHandoff(codec, { candidates, timelineEvents }));

        expect(decoded.timelineEvents).toStrictEqual(timelineEvents);
        expect(decoded.candidates).toStrictEqual(candidates);
    });

    it('should omit the anchor for a non challenge run handoff', () => {
        expect.assertions(1);

        expect(codec.decode(encodeHandoff(codec, { isChallengeRun: false, anchorSeconds: 12345 })).anchorSeconds).toBe(0);
    });

    it('should carry the anchor for a challenge run handoff', () => {
        expect.assertions(1);

        expect(codec.decode(encodeHandoff(codec, { isChallengeRun: true, anchorSeconds: 1800000000 })).anchorSeconds).toBe(1800000000);
    });

    it('should not carry handoff extras on a challenge payload', () => {
        expect.assertions(2);

        const decoded = codec.decode(
            codec.encode({
                field: givens,
                timelineEvents: [],
                kind: SharedPayloadKindEnum.Challenge,
                maxMistakes: 3,
                isChallengeRun: true,
                score: 900,
                candidates: { 2: [1] },
                anchorSeconds: 5,
                pencilCount: 0,
                screenshotCount: 0,
                rating: 0,
                isRatingCeiling: false,
                difficulty: null
            })
        );

        expect(decoded.score).toBe(0);
        expect(decoded.candidates).toStrictEqual({});
    });
});

describe('handoff candidate integrity', () => {
    const codec = new GameStateBinaryCodecV3();

    it('deduplicates candidate digits without carrying into another digit', () => {
        expect(codec.decode(encodeHandoff(codec, { candidates: { 2: [1, 1, 9, 9] } })).candidates).toStrictEqual({ 2: [1, 9] });
    });

    it.each([0, 10, 1.5])('rejects candidate digit %s', value => {
        expect(() => encodeHandoff(codec, { candidates: { 2: [value] } })).toThrow('Invalid candidate value');
    });

    it.each(['81', '-1', '1.5', '2,0'])('rejects candidate key %s', cellIndex => {
        expect(() => encodeHandoff(codec, { candidates: { [cellIndex]: [1] } })).toThrow('Invalid candidate cell index');
    });

    it('caps the anchor to the unsigned 32 bit maximum', () => {
        expect(codec.decode(encodeHandoff(codec, { isChallengeRun: true, anchorSeconds: 2 ** 32 })).anchorSeconds).toBe(2 ** 32 - 1);
    });

    it.each([
        [81, 1],
        [0, 10],
        [1.5, 2],
        [2, 1.5]
    ])('rejects invalid encoded pencil payload %s / %s', (cellIndex, value) => {
        expect(() => encodeChallenge(codec, [{ kind: TimelineEventKindEnum.Pencil, cellIndex, value, ts: 0 }])).toThrow(
            'Invalid timeline cell payload'
        );
    });
});
