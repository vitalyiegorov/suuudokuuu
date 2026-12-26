import { expect } from 'bun:test';

import { describe, it } from '@effect/vitest';
import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import { makeTestSqlLayer } from '@suuudokuuu/test-kit';
import * as Effect from 'effect/Effect';
import { identity } from 'effect/Function';
import * as Layer from 'effect/Layer';
import * as Option from 'effect/Option';

import { ReactivityKeyEnum } from '../../src/@generic/enum/reactivity-key.enum';
import { RunPhaseEnum } from '../../src/current-run/enum/run-phase.enum';
import { CurrentRunRepository } from '../../src/current-run/repository/current-run.repository';
import { trackInvalidations } from '../@generic/util/track-invalidations.util';

import type { CurrentRunType } from '../../src/current-run/type/current-run.type';

const currentRun: CurrentRunType = {
    sudokuString: '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
    difficulty: DifficultyEnum.Medium,
    rating: 2.6,
    isRatingCeiling: false,
    score: 1250,
    mistakes: 1,
    maxMistakes: 3,
    elapsedTime: 10,
    elapsedRemainderMs: 0,
    clockCheckpointMs: 1_760_000_100_000,
    phase: RunPhaseEnum.PLAYING,
    showAutoCandidates: true,
    inputMode: 'candidate',
    candidates: { '2': [1, 2, 4] },
    eliminatedCandidates: { '0-2': [3, 5] },
    timelineEvents: [
        { kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 1200, technique: SolutionTechniqueEnum.NakedSingle, score: 50 },
        { kind: TimelineEventKindEnum.Pencil, cellIndex: 7, value: 6, ts: 300 },
        { kind: TimelineEventKindEnum.Pause, ts: 900 }
    ],
    undoneMoves: [{ kind: TimelineEventKindEnum.Cell, cellIndex: 9, value: 3, ts: 200 }],
    challengeTimelineEvents: [{ kind: TimelineEventKindEnum.Hint, ts: 500 }],
    challengeState: 'challenge',
    challengeTime: 321,
    wallClockStartMs: 1_760_000_000_000,
    isChallengeRun: true,
    dailyDayNumber: 20_400,
    hasNewPersonalBestScore: false
};

const firstTickMs = 2600;
const secondTickMs = 3100;
const pausedTickMs = 9000;

const RepositoryTestLayer = CurrentRunRepository.layer.pipe(Layer.provideMerge(makeTestSqlLayer()));

describe('CurrentRunRepository', () => {
    it.effect('round-trips the run and its timeline events', () =>
        Effect.gen(function* () {
            const currentRunRepository = yield* CurrentRunRepository;
            expect(Option.isNone(yield* currentRunRepository.get)).toBe(true);

            yield* currentRunRepository.save(currentRun);
            expect(yield* currentRunRepository.get).toStrictEqual(Option.some(currentRun));
        }).pipe(Effect.provide(RepositoryTestLayer))
    );

    it.effect('ticks the wall-clock time since the checkpoint of an unpaused run under the run clock key only', () =>
        Effect.gen(function* () {
            const currentRunRepository = yield* CurrentRunRepository;

            yield* currentRunRepository.save(currentRun);

            const invalidatedKeys = yield* trackInvalidations(identity);

            yield* currentRunRepository.tick(currentRun.clockCheckpointMs + firstTickMs);
            yield* currentRunRepository.tick(currentRun.clockCheckpointMs + secondTickMs);
            expect(Option.getOrThrow(yield* currentRunRepository.get)).toEqual<unknown>(
                expect.objectContaining({
                    elapsedTime: currentRun.elapsedTime + 3,
                    elapsedRemainderMs: 100,
                    clockCheckpointMs: currentRun.clockCheckpointMs + secondTickMs
                })
            );

            yield* currentRunRepository.save({ ...currentRun, phase: RunPhaseEnum.PAUSED });
            yield* currentRunRepository.tick(currentRun.clockCheckpointMs + pausedTickMs);

            expect(yield* currentRunRepository.get).toStrictEqual(Option.some({ ...currentRun, phase: RunPhaseEnum.PAUSED }));
            expect(invalidatedKeys).toStrictEqual([
                ReactivityKeyEnum.RunClock,
                ReactivityKeyEnum.RunClock,
                ReactivityKeyEnum.CurrentRun,
                ReactivityKeyEnum.RunClock,
                ReactivityKeyEnum.RunClock
            ]);
        }).pipe(Effect.scoped, Effect.provide(RepositoryTestLayer))
    );
});
