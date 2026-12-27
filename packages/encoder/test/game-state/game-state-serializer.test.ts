import { describe, expect, it } from 'bun:test';

import { BitOutputStream } from '@thi.ng/bitstream';
import { compressToEncodedURIComponent } from 'lz-string';

import { BIT_ENCODING } from '../../src/@generic/constant/bit-encoding.constant.ts';
import { SharedPayloadKindEnum } from '../../src/@generic/enum/shared-payload-kind.enum.ts';
import { TimelineEventKindEnum } from '../../src/@generic/enum/timeline-event-kind.enum.ts';
import { GameStateSerializer } from '../../src/game-state/class/game-state-serializer.class.ts';
import { SudokuStringEncoder } from '../../src/game-state/class/sudoku-string-encoder.class.ts';
import { givens } from '../@generic/constant/givens.constant.ts';

import type { TimelineEventInterface } from '../../src/@generic/interface/timeline-event.interface.ts';

const { cellIndexBits: CELL_INDEX_BITS, timestampBits: TIMESTAMP_BITS, valueBits: VALUE_BITS } = BIT_ENCODING;

describe('GameStateSerializer', () => {
    const serializer = new GameStateSerializer();

    const puzzleLink = '_IAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqA';
    const challengeLink = '_KAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqDABDSFklsg';

    describe('decode', () => {
        it('should throw error for empty string', () => {
            expect.assertions(1);

            expect(() => serializer.decode('')).toThrow('Failed to decompress game state');
        });

        it('should throw error on invalid string', () => {
            expect.assertions(1);

            expect(() => serializer.decode('invalid-gibberish-123')).toThrow('Failed to decompress game state');
        });

        it('should reject a truncated v2 puzzle', () => {
            expect.assertions(1);

            const truncated = puzzleLink.slice(0, Math.floor(puzzleLink.length / 2));

            expect(() => serializer.decode(truncated)).toThrow();
        });
    });

    describe('decodeState', () => {
        const legacyPuzzlePayload =
            'CwJgXAAABQMgxASIIYCCBsBxAlATiwMAA0AdgfABMAzARIGQAhgZMIGoBdBAVkoBuAHgHkARgCQAwgIwAyMABmEAe4BCAAQAMYCWADMWtUA';

        it('should map a v2 challenge payload to cell timeline events', () => {
            expect.assertions(3);

            const decoded = serializer.decodeState(challengeLink);

            expect(decoded.kind).toBe(SharedPayloadKindEnum.Challenge);
            expect(decoded.timelineEvents).toHaveLength(3);
            expect(decoded.timelineEvents.every(event => event.kind === TimelineEventKindEnum.Cell)).toBe(true);
        });

        it('should map a v2 non challenge payload to a puzzle kind with no events', () => {
            expect.assertions(2);

            const decoded = serializer.decodeState(puzzleLink);

            expect(decoded.kind).toBe(SharedPayloadKindEnum.Puzzle);
            expect(decoded.timelineEvents).toStrictEqual([]);
        });

        it('should decode a v3 challenge payload round-tripped through encodeState', () => {
            expect.assertions(2);

            const timelineEvents: TimelineEventInterface[] = [
                { kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 10 },
                { kind: TimelineEventKindEnum.Away, ts: 3 },
                { kind: TimelineEventKindEnum.Return, ts: 400 }
            ];
            const decoded = serializer.decodeState(
                serializer.encodeState({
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
                })
            );

            expect(decoded.timelineEvents).toStrictEqual(timelineEvents);
            expect(decoded.elapsedTime).toBe(413);
        });

        it('should decode a v3 handoff payload with score and pencil marks', () => {
            expect.assertions(3);

            const candidates = { 40: [2, 6] };
            const decoded = serializer.decodeState(
                serializer.encodeState({
                    field: givens,
                    timelineEvents: [],
                    kind: SharedPayloadKindEnum.Handoff,
                    maxMistakes: 3,
                    isChallengeRun: true,
                    score: 4820,
                    candidates,
                    anchorSeconds: 1800000000,
                    pencilCount: 0,
                    screenshotCount: 0,
                    rating: 0,
                    isRatingCeiling: false,
                    difficulty: null
                })
            );

            expect(decoded.score).toBe(4820);
            expect(decoded.candidates).toStrictEqual(candidates);
            expect(decoded.anchorSeconds).toBe(1800000000);
        });

        it('should decode a legacy payload as a puzzle kind', () => {
            expect.assertions(2);

            const decoded = serializer.decodeState(legacyPuzzlePayload);

            expect(decoded.kind).toBe(SharedPayloadKindEnum.Puzzle);
            expect(decoded.field).toBe(givens);
        });

        it('should populate the unknown rating sentinel for a pre-binary legacy payload', () => {
            expect.assertions(3);

            const decoded = serializer.decodeState(legacyPuzzlePayload);

            expect(decoded.rating).toBe(0);
            expect(decoded.isRatingCeiling).toBe(false);
            expect(decoded.difficulty).toBeNull();
        });

        it('should populate the unknown rating sentinel for a legacy v2 binary payload', () => {
            expect.assertions(3);

            const decoded = serializer.decodeState(challengeLink);

            expect(decoded.rating).toBe(0);
            expect(decoded.isRatingCeiling).toBe(false);
            expect(decoded.difficulty).toBeNull();
        });

        it('should carry a known rating and difficulty through a v3 puzzle share', () => {
            expect.assertions(3);

            const decoded = serializer.decodeState(
                serializer.encodeState({
                    field: givens,
                    timelineEvents: [],
                    kind: SharedPayloadKindEnum.Puzzle,
                    maxMistakes: 3,
                    isChallengeRun: false,
                    score: 0,
                    candidates: {},
                    anchorSeconds: 0,
                    pencilCount: 0,
                    screenshotCount: 0,
                    rating: 96,
                    isRatingCeiling: true,
                    difficulty: 6
                })
            );

            expect(decoded.rating).toBe(96);
            expect(decoded.isRatingCeiling).toBe(true);
            expect(decoded.difficulty).toBe(6);
        });

        it('should keep v3 payloads prefixed and url path safe', () => {
            expect.assertions(1);

            const encoded = serializer.encodeState({
                field: givens,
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
            });

            expect(encoded).toMatch(/^_[\w-]*$/u);
        });
    });

    describe('legacy format compatibility', () => {
        const legacyPuzzle = 'CwJgXAAABQMgxASIIYCCBsBxAlATiwMAA0AdgfABMAzARIGQAhgZMIGoBdBAVkoBuAHgHkARgCQAwgIwAyMABmEAe4BCAAQAMYCWADMWtUA';
        const legacyChallenge =
            'CwJgXAAABQMgxASIIYCCBsBxAlATiwMAA0AdgfABMAzARIGQAhgZMIGoBdBAVkoBuAHgHkARgCQAwgIwAyMABmEAe4BCAAQkhwAEACBAAIAbABgA0+fAASAAwCOAGAAIAwQFAAHAAMATQBgAeEgAQgARDABj8ACQg+gAy2wBNAGAAaHMkAFDvYABDgHCAFEMeMV8AByEAIFt0xIBEIIAjACVvGABBgCj8iQBlMRZzAFH6WwAegGHbAAkAYxFvAHMAQABY7oAWsVcggHGAKlsAC-GAXAAOmYAT7wA-AEFzexBksQBRdwAJgDGATHtxkRQcgAUu8ADS7swQKUxBAJGAAMzwiRAA';

        it('should decode a legacy puzzle link', () => {
            expect.assertions(1);

            const decoded = serializer.decode(legacyPuzzle);

            expect(decoded).toEqual([givens, [], 3, false, 0]);
        });

        it('should decode a legacy challenge link', () => {
            expect.assertions(4);

            const decoded = serializer.decode(legacyChallenge);

            expect(decoded[0]).toBe(givens);
            expect(decoded[1]).toHaveLength(51);
            expect(decoded[3]).toBe(true);
            expect(decoded[4]).toBe(612);
        });

        it('should throw when a legacy payload has no length delimiter', () => {
            expect.assertions(1);

            const payload = compressToEncodedURIComponent('no-delimiter-here');

            expect(() => serializer.decode(payload)).toThrow('Invalid game state format');
        });

        it('should throw when a legacy segment length is not a number', () => {
            expect.assertions(1);

            const payload = compressToEncodedURIComponent('xx:abc');

            expect(() => serializer.decode(payload)).toThrow('Invalid game state format');
        });

        it('should throw when a legacy segment length is negative', () => {
            expect.assertions(1);

            const payload = compressToEncodedURIComponent('-1:abc');

            expect(() => serializer.decode(payload)).toThrow('Invalid game state format');
        });

        it('should throw when a legacy payload has fewer than four segments', () => {
            expect.assertions(1);

            const payload = compressToEncodedURIComponent('2:ab3:cde');

            expect(() => serializer.decode(payload)).toThrow('Invalid game state format');
        });

        it('should fall back to zero when a legacy max mistakes segment is not numeric', () => {
            expect.assertions(2);

            const fieldSegment = new SudokuStringEncoder().encode(givens);
            const segments = ['', 'not-a-number', '0'].reduce(
                (packed, segment) => `${packed}${segment.length}:${segment}`,
                `${fieldSegment.length}:${fieldSegment}`
            );
            const decoded = serializer.decode(compressToEncodedURIComponent(segments));

            expect(decoded[0]).toBe(givens);
            expect(decoded[2]).toBe(0);
        });
    });
});

describe('legacy solution step parsing', () => {
    it.each(['', '&l\u0080', String.fromCharCode(0)])('decodes frozen legacy steps %s', packedSteps => {
        const segments = [new SudokuStringEncoder().encode('.'.repeat(81)), packedSteps, '3', '1'];
        const payload = compressToEncodedURIComponent(segments.map(segment => `${segment.length}:${segment}`).join(''));
        const decoded = new GameStateSerializer().decode(payload);

        expect(decoded[1]).toStrictEqual(packedSteps === '&l\u0080' ? [{ cellIndex: 19, value: 3, ts: 100 }] : []);
        expect(decoded[4]).toBe(packedSteps === '&l\u0080' ? 100 : 0);
    });

    it('skips invalid legacy indexes and digits while preserving valid steps', () => {
        const out = new BitOutputStream();

        for (const { cellIndex, value } of [
            { cellIndex: 81, value: 4 },
            { cellIndex: 127, value: 4 },
            { cellIndex: 0, value: 0 },
            { cellIndex: 1, value: 15 },
            { cellIndex: 80, value: 9 }
        ]) {
            out.write(cellIndex, CELL_INDEX_BITS);
            out.write(value, VALUE_BITS);
            out.write(10, TIMESTAMP_BITS);
        }

        const segments = [new SudokuStringEncoder().encode('.'.repeat(81)), String.fromCharCode(...out.bytes()), '3', '1'];
        const payload = compressToEncodedURIComponent(segments.map(segment => `${segment.length}:${segment}`).join(''));

        expect(new GameStateSerializer().decode(payload)[1]).toStrictEqual([{ cellIndex: 80, value: 9, ts: 10 }]);
    });
});
