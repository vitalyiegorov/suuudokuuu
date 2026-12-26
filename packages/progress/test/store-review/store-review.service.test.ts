import { expect } from 'bun:test';

import { describe, it } from '@effect/vitest';
import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { DifficultyEnum } from '@suuudokuuu/generator';
import * as Effect from 'effect/Effect';
import * as TestClock from 'effect/testing/TestClock';

import { initialCurrentRun } from '../../src/current-run/constant/initial-current-run.constant.ts';
import { CurrentRunService } from '../../src/current-run/service/current-run.service.ts';
import { StoreReviewService } from '../../src/store-review/service/store-review.service.ts';
import { ProgressTestLayer } from '../@generic/layer/progress-test.layer.ts';

import type { CurrentRunType } from '../../src/current-run/type/current-run.type.ts';
import type { TimelineEventType } from '../../src/current-run/type/timeline-event.type.ts';

const hintEvent = { kind: TimelineEventKindEnum.Hint, ts: 1 } as const;

const finishWonRuns = (count: number, timelineEvents: readonly TimelineEventType[] = []) =>
    Effect.gen(function* () {
        const currentRunService = yield* CurrentRunService;

        const wonRun: CurrentRunType = { ...initialCurrentRun, difficulty: DifficultyEnum.Easy, timelineEvents: [...timelineEvents] };

        yield* Effect.repeat(currentRunService.start(wonRun).pipe(Effect.andThen(currentRunService.finish(true, false))), {
            times: count - 1
        });
    });

const claimAfterWin = (appVersion: string) => Effect.flatMap(StoreReviewService, storeReview => storeReview.claimAfterWin(appVersion));

describe('StoreReviewService', () => {
    it.effect('is not eligible below three won games', () =>
        Effect.gen(function* () {
            yield* finishWonRuns(2);
            expect(yield* claimAfterWin('1.0.0')).toBe(false);
        }).pipe(Effect.provide(ProgressTestLayer))
    );

    it.effect('does not count lost games toward the threshold', () =>
        Effect.gen(function* () {
            yield* finishWonRuns(2);
            yield* Effect.flatMap(CurrentRunService, currentRunService => currentRunService.finish(false, false));

            expect(yield* claimAfterWin('1.0.0')).toBe(false);
        }).pipe(Effect.provide(ProgressTestLayer))
    );

    it.effect('is eligible after the third won game and claims the request', () =>
        Effect.gen(function* () {
            yield* finishWonRuns(3);

            expect(yield* claimAfterWin('1.0.0')).toBe(true);
            expect(yield* claimAfterWin('1.0.1')).toBe(false);
        }).pipe(Effect.provide(ProgressTestLayer))
    );

    it.effect('waits 120 days between requests', () =>
        Effect.gen(function* () {
            yield* finishWonRuns(3);
            yield* claimAfterWin('1.0.0');
            yield* TestClock.adjust('119 days');

            expect(yield* claimAfterWin('1.1.0')).toBe(false);

            yield* TestClock.adjust('1 day');

            expect(yield* claimAfterWin('1.1.0')).toBe(true);
        }).pipe(Effect.provide(ProgressTestLayer))
    );

    it.effect('never requests twice for the same app version', () =>
        Effect.gen(function* () {
            yield* finishWonRuns(3);
            yield* claimAfterWin('1.0.0');
            yield* TestClock.adjust('365 days');

            expect(yield* claimAfterWin('1.0.0')).toBe(false);
        }).pipe(Effect.provide(ProgressTestLayer))
    );

    it.effect('is not eligible after a hint-assisted win', () =>
        Effect.gen(function* () {
            yield* finishWonRuns(3, [hintEvent]);

            expect(yield* claimAfterWin('1.0.0')).toBe(false);
        }).pipe(Effect.provide(ProgressTestLayer))
    );

    it.effect('is not eligible without a finished run', () =>
        Effect.gen(function* () {
            yield* finishWonRuns(3);
            yield* Effect.flatMap(CurrentRunService, currentRunService => currentRunService.reset);

            expect(yield* claimAfterWin('1.0.0')).toBe(false);
        }).pipe(Effect.provide(ProgressTestLayer))
    );
});
