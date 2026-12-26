import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import * as Clock from 'effect/Clock';
import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Fiber from 'effect/Fiber';
import * as FiberSet from 'effect/FiberSet';
import * as Layer from 'effect/Layer';
import * as Option from 'effect/Option';
import * as Struct from 'effect/Struct';

import { makeAtomically } from '../../@generic/util/make-atomically.util';
import { CompletedGameService } from '../../completed-game/service/completed-game.service';
import { DifficultyStatsService } from '../../difficulty-stats/service/difficulty-stats.service';
import { PlayerStatsService } from '../../player-stats/service/player-stats.service';
import { RunTimeline } from '../class/run-timeline.class';
import { initialCurrentRun } from '../constant/initial-current-run.constant';
import { RunPhaseEnum } from '../enum/run-phase.enum';
import { CurrentRunRepository } from '../repository/current-run.repository';
import { gameStateToString } from '../util/game-state-to-string.util';
import { getDayNumber } from '../util/get-day-number.util';
import { getDayStreak } from '../util/get-day-streak.util';
import { isHintFreeRun } from '../util/is-hint-free-run.util';

import type { DifficultyStatsType } from '../../difficulty-stats/type/difficulty-stats.type';
import type { PlayerStatsType } from '../../player-stats/type/player-stats.type';
import type { CurrentRunType } from '../type/current-run.type';
import type { CellInterface } from '@suuudokuuu/generator';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

type TechniqueUsageCountsType = PlayerStatsType['techniqueUsageCounts'];
type InputStateType = Pick<CurrentRunType, 'inputMode' | 'showAutoCandidates'>;
type StatsMoveType = (run: CurrentRunType, counts: TechniqueUsageCountsType) => [CurrentRunType, TechniqueUsageCountsType];

const MillisecondsPerSecond = 1000;

const resumeRun = (run: CurrentRunType): CurrentRunType => ({ ...run, phase: RunPhaseEnum.PLAYING });

const restartRunClock = (run: CurrentRunType, nowMs: number): CurrentRunType =>
    run.isChallengeRun && run.clockCheckpointMs > 0 ? run : { ...run, clockCheckpointMs: nowMs };

const pauseRun = (run: CurrentRunType, shouldShowPauseScreen: boolean): CurrentRunType =>
    run.isChallengeRun || run.phase === RunPhaseEnum.FINISHED
        ? run
        : { ...run, phase: shouldShowPauseScreen ? RunPhaseEnum.PAUSED : RunPhaseEnum.AWAY };

const anchorChallengeClock = (run: CurrentRunType, nowMs: number): CurrentRunType =>
    run.wallClockStartMs === 0 ? { ...run, wallClockStartMs: nowMs - run.elapsedTime * MillisecondsPerSecond } : run;

const addDayNumber = (dayNumbers: readonly number[], dayNumber: number): number[] => {
    if (dayNumbers.includes(dayNumber)) {
        return [...dayNumbers];
    }

    const nextDayNumbers = [...dayNumbers, dayNumber];

    nextDayNumbers.sort((firstDayNumber, secondDayNumber) => firstDayNumber - secondDayNumber);

    return nextDayNumbers;
};

const getFinishedPlayerStats = (playerStats: PlayerStatsType, run: CurrentRunType, isWon: boolean, nowMs: number): PlayerStatsType => {
    const playedDayNumbers = addDayNumber(playerStats.playedDayNumbers, getDayNumber(nowMs));

    if (!isWon || run.dailyDayNumber <= 0) {
        return { ...playerStats, playedDayNumbers };
    }

    const dailyCompletedDayNumbers = addDayNumber(playerStats.dailyCompletedDayNumbers, run.dailyDayNumber);
    const dailyBestStreak = Math.max(playerStats.dailyBestStreak, getDayStreak(dailyCompletedDayNumbers, run.dailyDayNumber));

    return { ...playerStats, playedDayNumbers, dailyCompletedDayNumbers, dailyBestStreak };
};

const getFinishedStats = (stats: DifficultyStatsType, run: CurrentRunType, isWon: boolean, isChallenge: boolean): DifficultyStatsType => {
    const challengeCount = isChallenge ? 1 : 0;

    if (!isWon) {
        return {
            ...stats,
            gamesCompleted: stats.gamesCompleted + 1,
            gamesLost: stats.gamesLost + 1,
            challengesLost: stats.challengesLost + challengeCount
        };
    }

    const isHintFree = isHintFreeRun(run);
    const isBestRating = isHintFree && run.rating > stats.bestRating;
    const isBestTime = isHintFree && (stats.bestTime === 0 || run.elapsedTime < stats.bestTime);

    return {
        ...stats,
        gamesCompleted: stats.gamesCompleted + 1,
        averageTime: (stats.averageTime * stats.gamesWon + run.elapsedTime) / (stats.gamesWon + 1),
        bestTime: isBestTime ? run.elapsedTime : stats.bestTime,
        gamesWon: stats.gamesWon + 1,
        gamesWonWithoutMistakes: stats.gamesWonWithoutMistakes + (isHintFree && run.mistakes === 0 ? 1 : 0),
        hardcoreWon: stats.hardcoreWon + (run.maxMistakes === 0 ? 1 : 0),
        challengesWon: stats.challengesWon + challengeCount,
        bestScore: isHintFree ? Math.max(stats.bestScore, run.score) : stats.bestScore,
        bestRating: isBestRating ? run.rating : stats.bestRating,
        isBestRatingCeiling: isBestRating ? run.isRatingCeiling : stats.isBestRatingCeiling
    };
};

export class CurrentRunService extends Context.Service<CurrentRunService>()('@suuudokuuu/progress/CurrentRunService', {
    make: Effect.gen(function* () {
        const atomically = yield* makeAtomically;
        const currentRunRepository = yield* CurrentRunRepository;
        const playerStatsService = yield* PlayerStatsService;
        const difficultyStatsService = yield* DifficultyStatsService;
        const completedGameService = yield* CompletedGameService;

        const finishingRuns = yield* FiberSet.make();

        const applyStatsMove = Effect.fnUntraced(function* (statsMove: StatsMoveType) {
            const currentRun = yield* currentRunRepository.get;

            if (Option.isNone(currentRun)) {
                return;
            }

            const playerStats = yield* playerStatsService.get;
            const [nextRun, techniqueUsageCounts] = statsMove(currentRun.value, playerStats.techniqueUsageCounts);

            if (nextRun !== currentRun.value) {
                yield* currentRunRepository.save(nextRun);
            }

            if (techniqueUsageCounts !== playerStats.techniqueUsageCounts) {
                yield* playerStatsService.save({ ...playerStats, techniqueUsageCounts });
            }
        });
        const tickClock = Effect.flatMap(Clock.currentTimeMillis, currentRunRepository.tick);
        const updateRunWithStats = (statsMove: StatsMoveType) =>
            atomically(Effect.andThen(tickClock, applyStatsMove(statsMove))).pipe(Effect.orDie);
        const updateRun = (update: (run: CurrentRunType) => CurrentRunType) => updateRunWithStats((run, counts) => [update(run), counts]);
        const returnToCurrentRun = Effect.flatMap(Clock.currentTimeMillis, nowMs =>
            updateRun(run => new RunTimeline(restartRunClock(anchorChallengeClock(run, nowMs), nowMs)).markReturn())
        );
        const finishRun = Effect.fn('CurrentRunService.finish')(
            function* (isWon: boolean, isChallenge: boolean) {
                const nowMs = yield* Clock.currentTimeMillis;

                yield* currentRunRepository.tick(nowMs);

                const currentRun = yield* currentRunRepository.get;

                if (Option.isNone(currentRun) || currentRun.value.phase === RunPhaseEnum.FINISHED) {
                    return;
                }

                const run = currentRun.value;
                const stats = yield* difficultyStatsService.findByDifficulty(run.difficulty);
                const playerStats = yield* playerStatsService.get;
                const hasNewPersonalBestScore =
                    isWon && !isChallenge && run.challengeState === '' && isHintFreeRun(run) && run.score > stats.bestScore;

                yield* currentRunRepository.save({
                    ...run,
                    hasNewPersonalBestScore,
                    phase: RunPhaseEnum.FINISHED
                });
                yield* playerStatsService.save(getFinishedPlayerStats(playerStats, run, isWon, nowMs));
                yield* difficultyStatsService.save(getFinishedStats(stats, run, isWon, isChallenge));

                if (isWon) {
                    yield* completedGameService.insert({
                        ...Struct.pick(run, ['difficulty', 'rating', 'isRatingCeiling', 'elapsedTime', 'score', 'mistakes', 'maxMistakes']),
                        encodedState: gameStateToString(run, SharedPayloadKindEnum.Handoff),
                        completedAt: nowMs,
                        dailyDayNumber: run.dailyDayNumber > 0 ? run.dailyDayNumber : null
                    });
                }
            },
            atomically,
            Effect.orDie
        );

        return {
            get: currentRunRepository.get,
            start: (
                setup: Pick<
                    CurrentRunType,
                    'dailyDayNumber' | 'difficulty' | 'isChallengeRun' | 'isRatingCeiling' | 'maxMistakes' | 'rating' | 'sudokuString'
                > &
                    Partial<CurrentRunType>
            ) => currentRunRepository.save({ ...initialCurrentRun, ...setup }),
            load: Effect.fn('CurrentRunService.load')(function* (run: CurrentRunType) {
                const nowMs = yield* Clock.currentTimeMillis;
                const needsWallClock = run.challengeState !== '' || run.isChallengeRun;

                yield* currentRunRepository.save(
                    restartRunClock(resumeRun({ ...run, ...(needsWallClock && { wallClockStartMs: nowMs }) }), nowMs)
                );
            }),
            reset: Effect.andThen(
                FiberSet.awaitEmpty(finishingRuns),
                atomically(Effect.tap(currentRunRepository.get, () => currentRunRepository.remove))
            ).pipe(Effect.orDie),
            pause: (shouldShowPauseScreen = true) => updateRun(run => pauseRun(run, shouldShowPauseScreen)),
            resume: Effect.flatMap(Clock.currentTimeMillis, nowMs =>
                atomically(
                    applyStatsMove((run, counts) => [
                        run.phase === RunPhaseEnum.FINISHED ? run : restartRunClock(resumeRun(run), nowMs),
                        counts
                    ])
                )
            ).pipe(Effect.orDie),
            tick: tickClock,
            stopClock: updateRun(run => (run.isChallengeRun ? run : { ...run, clockCheckpointMs: 0 })),
            focus: Effect.fn('CurrentRunService.focus')(
                function* (shouldStartClock: boolean) {
                    const nowMs = yield* Clock.currentTimeMillis;
                    const currentRun = yield* currentRunRepository.get;

                    if (Option.isNone(currentRun)) {
                        return { isChallengeRun: false, shouldRunTimer: false };
                    }

                    const { isChallengeRun, phase } = currentRun.value;
                    const shouldRunTimer = phase === RunPhaseEnum.PLAYING || phase === RunPhaseEnum.AWAY;

                    if (!shouldRunTimer) {
                        return { isChallengeRun, shouldRunTimer };
                    }

                    yield* isChallengeRun
                        ? returnToCurrentRun
                        : currentRunRepository.save(restartRunClock(resumeRun(currentRun.value), shouldStartClock ? nowMs : 0));

                    return { isChallengeRun, shouldRunTimer };
                },
                atomically,
                Effect.orDie
            ),
            returnToRun: returnToCurrentRun,
            leaveRun: updateRun(run => (run.isChallengeRun ? new RunTimeline(run).markAway() : run)),
            screenshot: updateRun(run => (run.isChallengeRun ? new RunTimeline(run).markScreenshot() : run)),
            save: (move: Parameters<RunTimeline['addMove']>[0]) => updateRun(run => new RunTimeline(run).addMove(move)),
            classifyMove: (move: Parameters<RunTimeline['classifyMove']>[1]) =>
                updateRunWithStats((run, counts) => new RunTimeline(run).classifyMove(counts, move)),
            openHint: (technique: SolutionTechniqueEnum) => updateRun(run => new RunTimeline(run).openHint(technique)),
            revealHintLevel: updateRun(run => new RunTimeline(run).chargeHintLevel()),
            hint: (eliminations: Parameters<RunTimeline['applyHint']>[0]) => updateRun(run => new RunTimeline(run).applyHint(eliminations)),
            undo: (fieldState: Parameters<RunTimeline['undoMove']>[1]) =>
                updateRunWithStats((run, counts) => new RunTimeline(run).undoMove(counts, fieldState)),
            redo: (fieldState: Parameters<RunTimeline['redoMove']>[1]) =>
                updateRunWithStats((run, counts) => new RunTimeline(run).redoMove(counts, fieldState)),
            mistake: (cell: CellInterface) => updateRun(run => new RunTimeline(run).addMistake(cell)),
            toggleAutoCandidates: (inputState: InputStateType) => updateRun(run => new RunTimeline(run).toggleAutoCandidates(inputState)),
            toggleInputMode: (inputState: InputStateType) => updateRun(run => ({ ...run, ...inputState })),
            toggleCellCandidate: (payload: Parameters<RunTimeline['toggleCellCandidate']>[0]) =>
                updateRun(run => new RunTimeline(run).toggleCellCandidate(payload)),
            finish: (isWon: boolean, isChallenge: boolean, pendingWrites: Effect.Effect<unknown> = Effect.void) =>
                FiberSet.run(finishingRuns, Effect.andThen(pendingWrites, finishRun(isWon, isChallenge))).pipe(Effect.flatMap(Fiber.join))
        };
    })
}) {
    static readonly layer = Layer.effect(CurrentRunService, CurrentRunService.make).pipe(
        Layer.provide(
            Layer.mergeAll(CurrentRunRepository.layer, PlayerStatsService.layer, DifficultyStatsService.layer, CompletedGameService.layer)
        )
    );
}
