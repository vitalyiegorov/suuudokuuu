import { describe, expect, it } from 'bun:test';

import { GRID_CELL_COUNT } from '../../src/@generic/constant/grid-cell-count.constant.ts';
import { GRID_EMPTY_CELL } from '../../src/@generic/constant/grid-empty-cell.constant.ts';
import { SharedPayloadKindEnum } from '../../src/@generic/enum/shared-payload-kind.enum.ts';
import { TimelineEventKindEnum } from '../../src/@generic/enum/timeline-event-kind.enum.ts';
import { METADATA_TRAILER_FORMAT } from '../../src/binary-codec/constant/metadata-trailer-format.constant.ts';
import { GameStateSerializer } from '../../src/game-state/class/game-state-serializer.class.ts';
import { givens as givensMask } from '../@generic/constant/givens.constant.ts';
import { solvedBoard } from '../@generic/constant/solved-board.constant.ts';

import type { SolutionStepInterface } from '../../src/@generic/interface/solution-step.interface.ts';
import type { TimelineEventInterface } from '../../src/@generic/interface/timeline-event.interface.ts';

const { difficultyCodeMax: DIFFICULTY_CODE_MAX } = METADATA_TRAILER_FORMAT;

const buildStepsForEmptyCells = (): SolutionStepInterface[] => {
    const steps: SolutionStepInterface[] = [];

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        if (givensMask.charAt(cellIndex) === GRID_EMPTY_CELL) {
            steps.push({ cellIndex, value: parseInt(solvedBoard.charAt(cellIndex), 10), ts: 12 });
        }
    }

    return steps;
};

describe('GameStateSerializer v3 encoded size characterization', () => {
    const serializer = new GameStateSerializer();

    const buildCellEvents = (): TimelineEventInterface[] =>
        buildStepsForEmptyCells().map(step => ({
            kind: TimelineEventKindEnum.Cell,
            cellIndex: step.cellIndex,
            value: step.value,
            ts: step.ts
        }));

    const buildPencilMarks = (cellCount: number): Record<string, number[]> => {
        const candidates: Record<string, number[]> = {};

        for (let cellIndex = 0; cellIndex < cellCount; cellIndex += 1) {
            candidates[cellIndex] = [1, 4, 7];
        }

        return candidates;
    };

    it('should keep a v3 puzzle share under 40 characters', () => {
        expect.assertions(1);

        const encoded = serializer.encodeState({
            field: givensMask,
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
            difficulty: DIFFICULTY_CODE_MAX
        });

        expect(encoded.length).toBeLessThanOrEqual(40);
    });

    it('should keep a v3 challenge share with a technique stream under 240 characters', () => {
        expect.assertions(1);

        const encoded = serializer.encodeState({
            techniques: buildCellEvents().map((_, index) => index % 26),
            field: solvedBoard,
            timelineEvents: [
                ...buildCellEvents(),
                { kind: TimelineEventKindEnum.Away, ts: 4 },
                { kind: TimelineEventKindEnum.Return, ts: 300 },
                { kind: TimelineEventKindEnum.AutoCandidates, ts: 2 }
            ],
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
            difficulty: DIFFICULTY_CODE_MAX
        });

        expect(encoded.length).toBeLessThanOrEqual(240);
    });

    it('should keep a v3 handoff share with pencil marks and a technique stream under 320 characters', () => {
        expect.assertions(2);

        const candidates = buildPencilMarks(18);
        const encoded = serializer.encodeState({
            techniques: buildCellEvents().map((_, index) => index % 26),
            field: solvedBoard,
            timelineEvents: buildCellEvents(),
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
            difficulty: DIFFICULTY_CODE_MAX
        });

        expect(encoded.length).toBeLessThanOrEqual(320);
        expect(serializer.decodeState(encoded).candidates).toStrictEqual(candidates);
    });

    it('should keep every v3 payload url path safe', () => {
        expect.assertions(1);

        const encoded = serializer.encodeState({
            field: solvedBoard,
            timelineEvents: buildCellEvents(),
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
            difficulty: DIFFICULTY_CODE_MAX
        });

        expect(encoded).toMatch(/^_[\w-]*$/u);
    });
});
