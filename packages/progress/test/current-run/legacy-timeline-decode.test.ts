import { expect } from 'bun:test';

import { describe, it } from '@effect/vitest';
import { GameStateSerializer, TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import * as Effect from 'effect/Effect';
import * as Schema from 'effect/Schema';

import { CompletedGameSchema } from '../../src/completed-game/schema/completed-game.schema.ts';
import { initialCurrentRun } from '../../src/current-run/constant/initial-current-run.constant.ts';
import { CurrentRunSchema } from '../../src/current-run/schema/current-run.schema.ts';
import { TimelineEventSchema } from '../../src/current-run/schema/timeline-event.schema.ts';

const legacyCellEvent = {
    kind: TimelineEventKindEnum.Cell,
    cellIndex: 2,
    value: 4,
    ts: 7,
    technique: SolutionTechniqueEnum.NakedSingle,
    score: 0
} as const;

describe('Legacy timeline decoding', () => {
    it.effect('decodes current-run JSON columns without hint metadata', () =>
        Effect.gen(function* () {
            const encodedRun = yield* Schema.encodeEffect(CurrentRunSchema)(initialCurrentRun);
            const decodedRun = yield* Schema.decodeEffect(CurrentRunSchema)({
                ...encodedRun,
                timelineEvents: JSON.stringify([legacyCellEvent]),
                undoneMoves: JSON.stringify([legacyCellEvent]),
                challengeTimelineEvents: JSON.stringify([legacyCellEvent])
            });
            expect(decodedRun.timelineEvents).toStrictEqual([legacyCellEvent]);
            expect(decodedRun.undoneMoves).toStrictEqual([legacyCellEvent]);
            expect(decodedRun.challengeTimelineEvents).toStrictEqual([legacyCellEvent]);
            expect(decodedRun.timelineEvents[0]).not.toHaveProperty(['hinted']);
        })
    );

    it.effect('decodes a completed-game row and its frozen legacy replay timeline without hint metadata', () =>
        Effect.gen(function* () {
            const completedGame = yield* Schema.decodeEffect(CompletedGameSchema)({
                difficulty: DifficultyEnum.Medium,
                encodedState: '_OwPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqAalQDDhYCWCCwEA',
                rating: 0,
                isRatingCeiling: 0,
                elapsedTime: 0,
                score: 0,
                mistakes: 0,
                maxMistakes: 3,
                completedAt: 0,
                dailyDayNumber: null
            });
            const decodedState = new GameStateSerializer().decodeState(completedGame.encodedState);
            const timeline = yield* Schema.decodeEffect(Schema.Array(TimelineEventSchema))(decodedState.timelineEvents);

            expect(timeline[0]).toStrictEqual({ kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 7 });
            expect(timeline).toStrictEqual(decodedState.timelineEvents);
            expect(timeline[0]).not.toHaveProperty(['hinted']);
            expect(decodedState.hints).toBeNull();
        })
    );
});
